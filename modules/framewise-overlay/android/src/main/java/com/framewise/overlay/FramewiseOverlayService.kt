package com.framewise.overlay

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.Service
import android.content.Context
import android.content.Intent
import android.graphics.Canvas
import android.graphics.Paint
import android.graphics.PixelFormat
import android.os.Build
import android.os.IBinder
import android.view.Gravity
import android.view.View
import android.view.WindowManager
import android.hardware.Sensor
import android.hardware.SensorEvent
import android.hardware.SensorEventListener
import android.hardware.SensorManager

class FramewiseOverlayService : Service(), SensorEventListener {
  private var windowManager: WindowManager? = null
  private var guideView: GuideView? = null
  private var guide = "thirds"
  private var opacity = 0.82f
  private var scale = 1f
  private var roll = 0f
  private var sensorManager: SensorManager? = null

  override fun onCreate() {
    super.onCreate()
    running = true
    createNotification()
    sensorManager = getSystemService(Context.SENSOR_SERVICE) as SensorManager
    sensorManager?.getDefaultSensor(Sensor.TYPE_ACCELEROMETER)?.let {
      sensorManager?.registerListener(this, it, SensorManager.SENSOR_DELAY_UI)
    }
  }

  override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
    guide = intent?.getStringExtra("guide") ?: guide
    opacity = intent?.getFloatExtra("opacity", opacity) ?: opacity
    scale = intent?.getFloatExtra("scale", scale) ?: scale
    if (guideView == null) {
      windowManager = getSystemService(WINDOW_SERVICE) as WindowManager
      guideView = GuideView(this).also { view ->
        val windowType = if (Build.VERSION.SDK_INT >= 26) WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY else WindowManager.LayoutParams.TYPE_SYSTEM_ALERT
        val params = WindowManager.LayoutParams(
          WindowManager.LayoutParams.MATCH_PARENT,
          WindowManager.LayoutParams.MATCH_PARENT,
          windowType,
          WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE or WindowManager.LayoutParams.FLAG_NOT_TOUCHABLE or WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN,
          PixelFormat.TRANSLUCENT
        ).apply { gravity = Gravity.TOP or Gravity.START }
        try { windowManager?.addView(view, params) } catch (_: Exception) { stopSelf() }
      }
    }
    guideView?.setGuide(guide, opacity, roll, scale)
    return START_STICKY
  }

  private fun createNotification() {
    val channelId = "framewise_overlay"
    if (Build.VERSION.SDK_INT >= 26) {
      val channel = NotificationChannel(channelId, "Composition guide", NotificationManager.IMPORTANCE_LOW)
      (getSystemService(NOTIFICATION_SERVICE) as NotificationManager).createNotificationChannel(channel)
    }
    val notification = if (Build.VERSION.SDK_INT >= 26) Notification.Builder(this, channelId) else Notification.Builder(this)
    notification.setSmallIcon(android.R.drawable.ic_menu_camera)
      .setContentTitle("Framewise guide is active")
      .setContentText("Composition guides are above your camera. Return to Framewise to stop them.")
      .setOngoing(true)
    if (Build.VERSION.SDK_INT >= 34) {
      startForeground(4127, notification.build(), android.content.pm.ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE)
    } else startForeground(4127, notification.build())
  }

  override fun onSensorChanged(event: SensorEvent) {
    if (event.sensor.type == Sensor.TYPE_ACCELEROMETER) {
      roll = Math.toDegrees(kotlin.math.atan2(event.values[1].toDouble(), event.values[0].toDouble())).toFloat()
      guideView?.setGuide(guide, opacity, roll, scale)
    }
  }
  override fun onAccuracyChanged(sensor: Sensor?, accuracy: Int) = Unit
  override fun onBind(intent: Intent?): IBinder? = null
  override fun onDestroy() {
    running = false
    sensorManager?.unregisterListener(this)
    guideView?.let { try { windowManager?.removeView(it) } catch (_: Exception) { } }
    guideView = null
    super.onDestroy()
  }
  companion object { @Volatile var running: Boolean = false }

  private class GuideView(context: Context) : View(context) {
    private val paint = Paint(Paint.ANTI_ALIAS_FLAG).apply { color = android.graphics.Color.rgb(216, 245, 106); strokeWidth = 2f; style = Paint.Style.STROKE }
    private var kind = "thirds"
    private var alphaValue = 0.82f
    private var level = 0f
    private var size = 1f
    fun setGuide(guide: String, opacity: Float, roll: Float, scale: Float) { kind = guide; alphaValue = opacity.coerceIn(0.25f, 1f); level = roll; size = scale.coerceIn(0.72f, 1f); invalidate() }
    override fun onDraw(canvas: Canvas) {
      super.onDraw(canvas)
      paint.alpha = (255 * alphaValue).toInt()
      val w = width.toFloat(); val h = height.toFloat()
      canvas.save(); canvas.scale(size, size, w / 2, h / 2)
      when (kind) {
        "center" -> { canvas.drawLine(w/2, 0f, w/2, h, paint); canvas.drawLine(0f, h/2, w, h/2, paint); canvas.drawCircle(w/2, h/2, w*0.12f, paint) }
        "safe" -> { canvas.drawRect(w*.08f, h*.08f, w*.92f, h*.92f, paint); canvas.drawRect(w*.16f, h*.16f, w*.84f, h*.84f, paint) }
        "subject" -> { canvas.drawLine(w/3, 0f, w/3, h, paint); canvas.drawLine(0f, h/3, w, h/3, paint); canvas.drawCircle(w*.67f, h/3, w*.11f, paint); canvas.drawRect(w*.5f, h*.14f, w*.84f, h*.55f, paint) }
        "golden" -> { canvas.drawLine(w*.382f, 0f, w*.382f, h, paint); canvas.drawLine(0f, h*.382f, w, h*.382f, paint); canvas.drawCircle(w*.382f, h*.382f, w*.18f, paint) }
        else -> { canvas.drawLine(w/3, 0f, w/3, h, paint); canvas.drawLine(w*2/3, 0f, w*2/3, h, paint); canvas.drawLine(0f, h/3, w, h/3, paint); canvas.drawLine(0f, h*2/3, w, h*2/3, paint) }
      }
      canvas.save(); canvas.rotate(-level, w/2, h/2); paint.strokeWidth = 3f; canvas.drawLine(w*.12f, h*.5f, w*.88f, h*.5f, paint); canvas.restore()
      canvas.restore()
    }
  }
}
