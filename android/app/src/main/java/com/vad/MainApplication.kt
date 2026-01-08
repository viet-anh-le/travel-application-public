package com.vad

import android.app.Application
import com.facebook.react.PackageList
import com.facebook.react.ReactApplication
import com.facebook.react.ReactHost
import com.facebook.react.ReactNativeApplicationEntryPoint.loadReactNative
import com.facebook.react.defaults.DefaultReactHost.getDefaultReactHost
import com.vad.MyVadPackage
import com.vad.STTPackage

import android.os.Build
import android.app.NotificationChannel
import android.app.NotificationManager
import android.content.Context

class MainApplication : Application(), ReactApplication {

  override val reactHost: ReactHost by lazy {
    getDefaultReactHost(
      context = applicationContext,
      packageList =
        PackageList(this).packages.apply {
          add(MyVadPackage())
            add(STTPackage())
        },
    )
  }

  override fun onCreate() {
    super.onCreate()
    loadReactNative(this)

    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O){
      val channel = NotificationChannel(
        "running_channel",
        "Running Notifications",
        NotificationManager.IMPORTANCE_HIGH
      )
      val notificationManager = getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
      notificationManager.createNotificationChannel(channel)
    }
  }
}
