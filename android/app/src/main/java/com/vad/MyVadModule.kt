package com.vad

import com.facebook.react.bridge.*
import com.facebook.react.module.annotations.ReactModule
import com.facebook.react.modules.core.DeviceEventManagerModule

import android.content.Intent
import android.os.Build
import com.vad.RunningService

@ReactModule(name = MyVadModule.NAME)
class MyVadModule(reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext) {

    override fun getName() = NAME

    companion object {
        const val NAME = "MyVadModule"
        var instance: MyVadModule? = null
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

    @ReactMethod
    fun startService() {
        val context = reactApplicationContext
        val intent = Intent(context, RunningService::class.java).apply {
            action = RunningService.Actions.START.toString()
        }

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            context.startForegroundService(intent)
        } else {
            context.startService(intent)
        }
    }

}
