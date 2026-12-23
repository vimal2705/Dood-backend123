const DEFAULT_REQUIRED_MESSAGE =
  "This version of Dood can no longer run. Update to continue.";
const DEFAULT_OPTIONAL_MESSAGE =
  "A newer version of Dood is available on the store.";

const normalizeVersion = (value, fallback) => {
  const raw = String(value || "").trim();
  if (!raw) return fallback;
  return raw.replace(/^v/i, "");
};

const normalizeBoolean = value => {
  const raw = String(value || "").trim().toLowerCase();
  return ["1", "true", "yes", "on"].includes(raw);
};

exports.getAppConfig = async (_req, res) => {
  try {
    const iosMin = normalizeVersion(process.env.IOS_MIN_VERSION, "1.0.0");
    const androidMin = normalizeVersion(
      process.env.ANDROID_MIN_VERSION,
      process.env.IOS_MIN_VERSION || "1.0.0",
    );

    const iosLatest = normalizeVersion(process.env.IOS_LATEST_VERSION, "");
    const androidLatest = normalizeVersion(
      process.env.ANDROID_LATEST_VERSION,
      process.env.IOS_LATEST_VERSION || "",
    );

    res.status(200).json({
      success: true,
      ios: {
        minVersion: iosMin,
        latestVersion: iosLatest,
        forceUpdate: normalizeBoolean(process.env.IOS_FORCE_UPDATE),
        storeUrl: String(process.env.IOS_STORE_URL || "").trim(),
      },
      android: {
        minVersion: androidMin,
        latestVersion: androidLatest,
        forceUpdate: normalizeBoolean(process.env.ANDROID_FORCE_UPDATE),
        storeUrl:
          String(process.env.ANDROID_STORE_URL || "").trim() ||
          "https://play.google.com/store/apps/details?id=com.jarvis.dood",
      },
      requiredMessage:
        String(process.env.FORCE_UPDATE_MESSAGE || "").trim() ||
        DEFAULT_REQUIRED_MESSAGE,
      optionalMessage:
        String(process.env.UPDATE_AVAILABLE_MESSAGE || "").trim() ||
        DEFAULT_OPTIONAL_MESSAGE,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || "Could not load app config",
    });
  }
};
