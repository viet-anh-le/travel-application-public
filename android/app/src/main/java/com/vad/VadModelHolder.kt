package com.vad

import ai.onnxruntime.OrtException

object VadModelHolder {
    private var instance: SlieroVadOnnxModel? = null

    fun getInstance(modelPath: String): SlieroVadOnnxModel {
        if (instance == null) {
            instance = SlieroVadOnnxModel(modelPath)
        }
        return instance!!
    }

    fun release() {
        instance?.close()
        instance = null
    }
}
