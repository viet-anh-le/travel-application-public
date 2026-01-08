package com.vad 

import android.app.Service 
import android.content.Intent 
import android.os.IBinder
import androidx.core.app.NotificationCompat 

import android.media.AudioFormat
import android.media.AudioRecord
import android.media.MediaRecorder

import java.io.File 
import java.io.FileOutputStream
import java.nio.ByteBuffer
import java.nio.ByteOrder

import okhttp3.MediaType.Companion.toMediaType
import okhttp3.MultipartBody
import okhttp3.Request
import okhttp3.RequestBody
import okhttp3.OkHttpClient
import okhttp3.Call
import okhttp3.Callback
import okhttp3.Response
import okhttp3.WebSocket
import okhttp3.WebSocketListener
import okio.ByteString.Companion.toByteString
import java.io.IOException

import android.Manifest
import androidx.annotation.RequiresPermission

import com.facebook.react.modules.core.DeviceEventManagerModule

import android.util.Base64
import org.json.JSONObject
import com.vad.MyVadModule
import com.vad.STTModule

import android.os.Handler
import android.os.Looper

class RunningService : Service() {
    private var vadModel: SlieroVadOnnxModel? = null
    private var recorder: AudioRecord? = null
    private var recordingThread: Thread? = null
    private var isRecording = false
    private var isAppForeground = false
    var lastVoiceTimestamp: Long = 0L
    private var silenceMs = 0
    var nomadoCalling = false
    var nomadoStartTime = 0L
    private var speechStartedThisSession = false
    val audioBufferQueue = mutableListOf<Short>()
    private var detectSocket: WebSocket? = null

    private var consecutiveHit = 0
    private val WAKE_THRESHOLD = 0.5
    private val REQUIRED_HITS = 1
    private var wakeTriggered = false

    val client = OkHttpClient.Builder()
        .connectTimeout(30, java.util.concurrent.TimeUnit.SECONDS)   
        .writeTimeout(30, java.util.concurrent.TimeUnit.SECONDS)    
        .readTimeout(60, java.util.concurrent.TimeUnit.SECONDS)      
        .callTimeout(0, java.util.concurrent.TimeUnit.SECONDS)      
        .build()

    private val SERVER_URL = "https://moralless-marylee-fully.ngrok-free.dev"

    override fun onCreate() {
        super.onCreate()
    }

    private val modelFile: File by lazy {
    val file = File(cacheDir, "silero_vad.onnx")
    if (!file.exists()) {
        assets.open("silero_vad.onnx").use { input ->
            FileOutputStream(file).use { output ->
                input.copyTo(output)
            }
        }
    }
    file
  }

    override fun onBind(p0: Intent?)  : IBinder? {
        return null
    }

    @RequiresPermission(Manifest.permission.RECORD_AUDIO)
    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int{
        when (intent?.action){
            Actions.START.toString() -> {
                start()
                initDetectSocket()
                startSendAudioRealtime(16000)
            }
            Actions.STOP.toString() -> stopSelf()
            Actions.APP_FOREGROUND.toString() -> isAppForeground = true
            Actions.APP_BACKGROUND.toString() -> isAppForeground = false
        }
        return super.onStartCommand(intent, flags, startId)
    }

    private fun start(){
        val notification = NotificationCompat.Builder(
        this, "running_channel"
        )
        .setSmallIcon(R.drawable.ic_launcher_foreground)
        .setContentTitle("VAD Streaming")
        .setContentText("Sending audio to server")
        .build()
        startForeground(1, notification)
    }

    enum class Actions {
        START, STOP, APP_FOREGROUND, APP_BACKGROUND
    }

    private fun onNomadoActivated() {
        nomadoCalling = true
        nomadoStartTime = System.currentTimeMillis()
        speechStartedThisSession = false       
        lastVoiceTimestamp = 0L                
        println("Nomado activated, waiting for user speech...")
    }

    private fun initDetectSocket() {
        val request = Request.Builder()
            .url("wss://moralless-marylee-fully.ngrok-free.dev/ws/detect")
            .build()

        detectSocket = client.newWebSocket(request, object : WebSocketListener() {

            override fun onMessage(webSocket: WebSocket, text: String) {
//                if (wakeTriggered) return
                try {
                    val json = JSONObject(text)
                    val score = json.optDouble("nomado", 0.0)

                    if (score > WAKE_THRESHOLD.toDouble()) {
                        consecutiveHit++
                    } else {
                        consecutiveHit = 0
                    }

                    if (!wakeTriggered && consecutiveHit >= REQUIRED_HITS) {
                        wakeTriggered = true
                        consecutiveHit = 0
                        println("DEBUG: === WAKEWORD DETECTED! ===")

                        if (!isAppForeground) {
                            println("DEBUG: App is in Background. Attempting launchApp()...")
                            launchApp()
                        }
                        if (!nomadoCalling) {
                                onNomadoActivated()
                                println("Nomado activated, waiting for user speech...")
                            }
                    }
                } catch (e: Exception) {
                    e.printStackTrace()
                }
            }

            override fun onFailure(webSocket: WebSocket, t: Throwable, response: Response?) {
                t.printStackTrace()
            }
        })
    }

    private fun resetWakeword() {
        wakeTriggered = false
        consecutiveHit = 0
    }

    private fun stopNomadoSession() {
        nomadoCalling = false
        speechStartedThisSession = false

        synchronized(audioBufferQueue) { audioBufferQueue.clear() }

        resetWakeword()

        println("DEBUG: Session ended. Ready for next Wakeword.")
    }


    @RequiresPermission(Manifest.permission.RECORD_AUDIO)
    fun startSendAudioRealtime(sampleRate: Int = 16000) {
        vadModel = VadModelHolder.getInstance(modelFile.absolutePath)
        if (isRecording) return

        val bufferSize = AudioRecord.getMinBufferSize(
            sampleRate,
            AudioFormat.CHANNEL_IN_MONO,
            AudioFormat.ENCODING_PCM_16BIT
        )

        recorder = AudioRecord.Builder()
            .setAudioSource(MediaRecorder.AudioSource.MIC)
            .setAudioFormat(
                AudioFormat.Builder()
                    .setEncoding(AudioFormat.ENCODING_PCM_16BIT)
                    .setSampleRate(sampleRate)
                    .setChannelMask(AudioFormat.CHANNEL_IN_MONO)
                    .build()
            )
            .setBufferSizeInBytes(bufferSize)
            .build()

        recorder?.startRecording()
        isRecording = true

        recordingThread = Thread {
            val audioBuffer = ShortArray(bufferSize)
            while (isRecording && !Thread.interrupted()) {
                val read = recorder?.read(audioBuffer, 0, bufferSize, AudioRecord.READ_BLOCKING) ?: 0
                if (read > 0) {
                    try {
                        if (nomadoCalling) {
                            recordQuestion(audioBuffer, read)
                        } else {
                            sendAudioToServer(audioBuffer, read)
                        }
                    } catch (e: Exception) {
                        e.printStackTrace()
                    }
                }
            }
        }
        recordingThread?.start()
    }

    private fun launchApp() {
        val launchIntent = packageManager.getLaunchIntentForPackage("com.vad")
        launchIntent?.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        startActivity(launchIntent)
    }

    private fun sendAudioToServer(shortArray: ShortArray, len: Int) {
        if (detectSocket == null) return

        val byteBuffer = ByteBuffer.allocate(len * 2)
            .order(ByteOrder.LITTLE_ENDIAN)

        for (i in 0 until len) {
            byteBuffer.putShort(shortArray[i])
        }

        detectSocket?.send(byteBuffer.array().toByteString())
    }

    private fun recordQuestion(audioBuffer: ShortArray, read: Int){
        if (!nomadoCalling) return

        val floatBuffer = FloatArray(read)
        for (i in 0 until read) {
            floatBuffer[i] = audioBuffer[i] / 32768f
        }
        val input = arrayOf(floatBuffer)
        val prob = vadModel?.call(input, 16000)?.get(0) ?: 0f
        val isSpeakingNow = prob > 0.6
        val currentTime = System.currentTimeMillis()
//        for (i in 0 until read) audioBufferQueue.add(audioBuffer[i])
        synchronized(audioBufferQueue) {
            for (i in 0 until read) audioBufferQueue.add(audioBuffer[i])
        }
        //Nếu chưa từng detect speech trong phiên này => chờ max 5s để bắt đầu
        if (!speechStartedThisSession) {
            if (isSpeakingNow) {
                speechStartedThisSession = true
                lastVoiceTimestamp = currentTime
                STTModule.instance?.emitSpeakingStatus(true)
                println("Speech started in this session")
            } else {
                if (currentTime - nomadoStartTime > 5000) {
                    println("Timeout waiting for speech (5s). Cancel Nomado.")
                    stopNomadoSession()
                }
            }
            return
        }
        if (isSpeakingNow) {
            lastVoiceTimestamp = currentTime
            if (audioBufferQueue.size >= 16000 * 20) {
                sendAudioQueue()
                stopNomadoSession()
            }
            STTModule.instance?.emitSpeakingStatus(true)
        } else {
            val silenceSinceLastVoice = currentTime - lastVoiceTimestamp
            if (lastVoiceTimestamp != 0L) {
                val silenceSinceLastVoice = currentTime - lastVoiceTimestamp
                if (silenceSinceLastVoice in 1000..1100) {
                    STTModule.instance?.emitSpeakingStatus(false)
                    sendAudioQueue()
                    stopNomadoSession()
                }
                else if (silenceSinceLastVoice > 1100){
                    stopNomadoSession()
                }
            }
        }
    }

    private fun sendAudioQueue() {
        val size = audioBufferQueue.size
        val byteBuffer = ByteBuffer.allocate(size * 2).order(ByteOrder.LITTLE_ENDIAN)
        for (s in audioBufferQueue) byteBuffer.putShort(s)
        val audioChunk = byteBuffer.array()
        sendAudioChunkToServer(audioChunk, false)
        audioBufferQueue.clear()
    }

    private fun sendAudioChunkToServer(audioBytes: ByteArray, eos: Boolean = false) {
        val requestBody = MultipartBody.Builder()
            .setType(MultipartBody.FORM)
            .addFormDataPart(
                "file",
                "audio.raw",
                RequestBody.create("application/octet-stream".toMediaType(), audioBytes)
            )
            .build()

        val request = Request.Builder()
            .url("$SERVER_URL/stt")
            .post(requestBody)
            .build()

        client.newCall(request).enqueue(object : Callback {
            override fun onFailure(call: Call, e: IOException) {
                e.printStackTrace()
                println("STT request failed: ${e.message}")
            }

            override fun onResponse(call: Call, response: Response) {
                if (response.isSuccessful) {
                    val bodyText = response.body?.string()
                    val text = JSONObject(bodyText).optString("text", "")
                    if (text.isNotEmpty()) {
                        STTModule.instance?.emitTextToRN(text)
                    }
                } else {
                    println("STT Failed: ${response.code}")
                }
            }
        })
//         client.newCall(request).enqueue(object : Callback {
//             override fun onFailure(call: Call, e: IOException) {
//                 e.printStackTrace()
//             }
//
//             override fun onResponse(call: Call, response: Response) {
//                 response.body?.byteStream()?.let { inputStream ->
//                     val file = File(cacheDir, "tts_output.wav")
//                     file.outputStream().use { output ->
//                         inputStream.copyTo(output)
//                     }
//
//                     val mediaPlayer = MediaPlayer()
//                     mediaPlayer.setDataSource(file.absolutePath)
//                     mediaPlayer.prepare()
//                     mediaPlayer.start()
//                 }
//             }
//         })
    }


    override fun onDestroy() {
        isRecording = false
        recorder?.stop()
        recorder?.release()
        recordingThread?.interrupt()
        super.onDestroy()
    }
}