package com.vad

import ai.onnxruntime.OnnxTensor
import ai.onnxruntime.OrtEnvironment
import ai.onnxruntime.OrtException
import ai.onnxruntime.OrtSession

/**
 * Silero VAD ONNX Model Wrapper
 * Converted from Java to Kotlin by ChatGPT
 */
class SlieroVadOnnxModel(modelPath: String) : AutoCloseable {
    // ONNX runtime session
    private val session: OrtSession

    // Model state - dimensions: [2, batch_size, 128]
    private var state: Array<Array<FloatArray>> = arrayOf()

    // Context - stores the tail of the previous audio chunk
    private var context: Array<FloatArray> = arrayOf()

    // Last sample rate
    private var lastSr = 0

    // Last batch size
    private var lastBatchSize = 0

    // Supported sample rates
    companion object {
        private val SAMPLE_RATES = listOf(8000, 16000)
    }

    init {
        val env = OrtEnvironment.getEnvironment()
        val opts = OrtSession.SessionOptions()
        opts.setInterOpNumThreads(1)
        opts.setIntraOpNumThreads(1)
        opts.addCPU(true)
        session = env.createSession(modelPath, opts)
        resetStates()
    }

    /** Reset states with default batch size */
    fun resetStates() {
        resetStates(1)
    }

    /** Reset states with specific batch size */
    fun resetStates(batchSize: Int) {
        state = Array(2) { Array(batchSize) { FloatArray(128) } }
        context = emptyArray()
        lastSr = 0
        lastBatchSize = 0
    }

    override fun close() {
        session.close()
    }

    /** Inner class for validation result */
    data class ValidationResult(val x: Array<FloatArray>, val sr: Int)

    /** Validate input data */
    private fun validateInput(xIn: Array<FloatArray>, srIn: Int): ValidationResult {
        var x = xIn
        var sr = srIn

        // Ensure input is at least 2D
        if (x.size == 1) {
            x = arrayOf(x[0])
        }

        // Check if input dimension is valid
        if (x.size > 2) {
            throw IllegalArgumentException("Incorrect audio data dimension: ${x[0].size}")
        }

        // Downsample if sample rate is a multiple of 16000
        if (sr != 16000 && sr % 16000 == 0) {
            val step = sr / 16000
            val reducedX = Array(x.size) { FloatArray(0) }
            for (i in x.indices) {
                val current = x[i]
                val newArr = FloatArray((current.size + step - 1) / step)
                var index = 0
                for (j in current.indices step step) {
                    newArr[index++] = current[j]
                }
                reducedX[i] = newArr
            }
            x = reducedX
            sr = 16000
        }

        if (!SAMPLE_RATES.contains(sr)) {
            throw IllegalArgumentException("Only supports sample rates $SAMPLE_RATES (or multiples of 16000)")
        }

        if (sr.toFloat() / x[0].size > 31.25) {
            throw IllegalArgumentException("Input audio is too short")
        }

        return ValidationResult(x, sr)
    }

    /** Call the ONNX model for inference */
    @Throws(OrtException::class)
    fun call(xIn: Array<FloatArray>, srIn: Int): FloatArray {
        var x = xIn
        var sr = srIn
        val result = validateInput(x, sr)
        x = result.x
        sr = result.sr

        val batchSize = x.size
        val numSamples = if (sr == 16000) 512 else 256
        val contextSize = if (sr == 16000) 64 else 32

        // Reset states only when sample rate or batch size changes
        when {
            lastSr != 0 && lastSr != sr -> resetStates(batchSize)
            lastBatchSize != 0 && lastBatchSize != batchSize -> resetStates(batchSize)
            lastBatchSize == 0 -> lastBatchSize = batchSize
        }

        // Initialize context if needed
        if (context.isEmpty()) {
            context = Array(batchSize) { FloatArray(contextSize) }
        }

        // Concatenate context and input
        val xWithContext = Array(batchSize) { FloatArray(contextSize + numSamples) }
        for (i in 0 until batchSize) {
            System.arraycopy(context[i], 0, xWithContext[i], 0, contextSize)
            System.arraycopy(x[i], 0, xWithContext[i], contextSize, numSamples)
        }

        val env = OrtEnvironment.getEnvironment()
        var inputTensor: OnnxTensor? = null
        var stateTensor: OnnxTensor? = null
        var srTensor: OnnxTensor? = null
        var ortOutputs: OrtSession.Result? = null

        try {
            inputTensor = OnnxTensor.createTensor(env, xWithContext)
            stateTensor = OnnxTensor.createTensor(env, state)
            srTensor = OnnxTensor.createTensor(env, longArrayOf(sr.toLong()))

            val inputs = hashMapOf(
                "input" to inputTensor,
                "sr" to srTensor,
                "state" to stateTensor
            )

            ortOutputs = session.run(inputs)
            val output = ortOutputs[0].value as Array<FloatArray>
            state = ortOutputs[1].value as Array<Array<FloatArray>>

            // Update context
            for (i in 0 until batchSize) {
                System.arraycopy(
                    xWithContext[i],
                    xWithContext[i].size - contextSize,
                    context[i],
                    0,
                    contextSize
                )
            }

            lastSr = sr
            lastBatchSize = batchSize
            return output[0]
        } finally {
            inputTensor?.close()
            stateTensor?.close()
            srTensor?.close()
            ortOutputs?.close()
        }
    }
}