package com.framewise.overlay

import android.content.Intent
import android.net.Uri
import android.provider.MediaStore
import android.provider.Settings
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class FramewiseOverlayModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("FramewiseOverlay")
    Function("hasPermission") {
      val context = appContext.reactContext ?: return@Function false
      Settings.canDrawOverlays(context)
    }
    Function("requestPermission") {
      val activity = appContext.currentActivity ?: return@Function false
      val intent = Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION, Uri.parse("package:${activity.packageName}"))
      activity.startActivity(intent)
      true
    }
    Function("isRunning") { FramewiseOverlayService.running }
    Function("start") { guide: String, opacity: Double, scale: Double ->
      val context = appContext.reactContext ?: return@Function false
      if (!Settings.canDrawOverlays(context)) return@Function false
      val intent = Intent(context, FramewiseOverlayService::class.java)
        .putExtra("guide", guide)
        .putExtra("opacity", opacity.toFloat())
        .putExtra("scale", scale.toFloat())
      if (android.os.Build.VERSION.SDK_INT >= 26) context.startForegroundService(intent) else context.startService(intent)
      true
    }
    Function("stop") {
      val context = appContext.reactContext ?: return@Function false
      context.stopService(Intent(context, FramewiseOverlayService::class.java))
      true
    }
    Function("openStockCamera") {
      val context = appContext.reactContext ?: return@Function false
      val intent = Intent(MediaStore.INTENT_ACTION_STILL_IMAGE_CAMERA).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
      if (intent.resolveActivity(context.packageManager) != null) context.startActivity(intent)
      true
    }
  }
}
