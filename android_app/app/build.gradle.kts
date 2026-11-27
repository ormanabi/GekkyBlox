plugins {
  alias(libs.plugins.android.application)
}

android {
  namespace = "com.gekkyblox.universe"
  compileSdk = 35

  defaultConfig {
    applicationId = "com.gekkyblox.universe"
    minSdk = 26
    targetSdk = 35
    versionCode = 3
    versionName = "3.0.0"
  }

  compileOptions {
    sourceCompatibility = JavaVersion.VERSION_17
    targetCompatibility = JavaVersion.VERSION_17
  }
}

dependencies {
  implementation("androidx.webkit:webkit:1.11.0")
}
