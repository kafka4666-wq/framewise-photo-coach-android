const { withAndroidManifest } = require("@expo/config-plugins");

module.exports = function withFramewiseOverlay(config) {
  return withAndroidManifest(config, (config) => {
    const manifest = config.modResults.manifest;
    manifest["uses-permission"] ||= [];

    const requiredPermissions = [
      "android.permission.SYSTEM_ALERT_WINDOW",
      "android.permission.FOREGROUND_SERVICE",
      "android.permission.FOREGROUND_SERVICE_SPECIAL_USE",
    ];
    for (const name of requiredPermissions) {
      if (!manifest["uses-permission"].some((item) => item.$?.["android:name"] === name)) {
        manifest["uses-permission"].push({ $: { "android:name": name } });
      }
    }

    const application = manifest.application?.[0];
    if (application) {
      application.service ||= [];
      const serviceName = "com.framewise.overlay.FramewiseOverlayService";
      if (!application.service.some((item) => item.$?.["android:name"] === serviceName)) {
        application.service.push({
          $: {
            "android:name": serviceName,
            "android:exported": "false",
            "android:foregroundServiceType": "specialUse",
          },
          property: [{
            $: {
              "android:name": "android.app.PROPERTY_SPECIAL_USE_FGS_SUBTYPE",
              "android:value": "User-controlled passive photo composition guides",
            },
          }],
        });
      }
    }
    return config;
  });
};
