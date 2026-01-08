package com.vad

import android.content.Intent
import android.Manifest
import android.content.pm.PackageManager
import android.os.Bundle
import com.facebook.react.ReactActivity
import com.facebook.react.ReactActivityDelegate
import com.facebook.react.defaults.DefaultNewArchitectureEntryPoint.fabricEnabled
import com.facebook.react.defaults.DefaultReactActivityDelegate
import com.vad.SlieroVadOnnxModel
import java.io.File
import java.io.FileOutputStream
import androidx.core.app.ActivityCompat
import androidx.core.content.ContextCompat
import android.os.Build
//Process Audio
import android.media.AudioFormat
import android.media.AudioRecord
import android.media.MediaRecorder
import kotlin.concurrent.thread
import com.vad.VadModelHolder

//Check ForegroundService
import android.app.ActivityManager
import android.content.Context
import com.vad.RunningService

import org.devio.rn.splashscreen.SplashScreen;
import com.swmansion.rnscreens.fragment.restoration.RNScreensFragmentFactory

class MainActivity : ReactActivity() {
    // private val sampleRate = 16000
    // private val bufferSize = AudioRecord.getMinBufferSize(
    //     sampleRate,
    //     AudioFormat.CHANNEL_IN_MONO,
    //     AudioFormat.ENCODING_PCM_FLOAT
    // )

    override fun onCreate(savedInstanceState: Bundle?) {
        SplashScreen.show(this);
        supportFragmentManager.fragmentFactory = RNScreensFragmentFactory()
        super.onCreate(savedInstanceState)

        // Kiểm tra quyền
        if (ContextCompat.checkSelfPermission(this, Manifest.permission.RECORD_AUDIO)
            != PackageManager.PERMISSION_GRANTED
        ) {
            ActivityCompat.requestPermissions(
                this,
                arrayOf(Manifest.permission.RECORD_AUDIO),
                1001
            )
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU){
                ActivityCompat.requestPermissions(
                this,
                arrayOf(Manifest.permission.POST_NOTIFICATIONS),
                1002
            )
            }
            return
        }
    }

    override fun getMainComponentName(): String {
        return "VAD" 
    }

    override fun onResume() {
        super.onResume()
        val intent = Intent(this, RunningService::class.java)
        intent.action = RunningService.Actions.APP_FOREGROUND.toString()
        startService(intent)
    }

    override fun onPause() {
        super.onPause()
        val intent = Intent(this, RunningService::class.java)
        intent.action = RunningService.Actions.APP_BACKGROUND.toString()
        startService(intent)
    }
    override fun onDestroy() {
        super.onDestroy()
    }

    override fun createReactActivityDelegate(): ReactActivityDelegate =
        DefaultReactActivityDelegate(this, mainComponentName, fabricEnabled)
}
