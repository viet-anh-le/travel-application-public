package com.vad

import com.facebook.react.bridge.*
import com.facebook.react.module.annotations.ReactModule
import com.facebook.react.modules.core.DeviceEventManagerModule

import android.content.Intent
import android.os.Build

@ReactModule(name = MyVadModule.NAME)
class STTModule(reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext) {

    override fun getName() = NAME

    companion object {
        const val NAME = "STTModule"
        var instance: STTModule? = null
    }

    init {
        instance = this
    }

    fun emitTextToRN(text: String) {
        val map = Arguments.createMap()
        map.putString("text", text)
        reactApplicationContext
            .getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter::class.java)
            .emit("STTResult", map)
    }

    fun emitSpeakingStatus(isSpeaking: Boolean){
        val map = Arguments.createMap()
        map.putBoolean("isSpeaking", isSpeaking)
        reactApplicationContext
            .getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter::class.java)
            .emit("isSpeakingEvent", map)
    }
}
