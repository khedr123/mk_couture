plugins {
    id("com.android.application")
    id("kotlin-android")
    // The Flutter Gradle Plugin must be applied after the Android and Kotlin Gradle plugins.
    id("dev.flutter.flutter-gradle-plugin")
}

android {
    namespace = "com.example.mk"
    compileSdk = flutter.compileSdkVersion
    ndkVersion = flutter.ndkVersion

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = JavaVersion.VERSION_17.toString()
    }

    defaultConfig {
        // TODO: Specify your own unique Application ID (https://developer.android.com/studio/build/application-id.html).
        applicationId = "com.example.mk"
        // You can update the following values to match your application needs.
        // For more information, see: https://flutter.dev/to/review-gradle-config.
        minSdk = flutter.minSdkVersion
        targetSdk = flutter.targetSdkVersion
        versionCode = flutter.versionCode
        versionName = flutter.versionName
    }

    buildTypes {
        release {
            // TODO: Add your own signing config for the release build.
            // Signing with the debug keys for now, so `flutter run --release` works.
            signingConfig = signingConfigs.getByName("debug")
        }
    }
}

flutter {
    source = "../.."
}

// Apply Google Services plugin to enable reading `google-services.json`
// Note: With the Kotlin DSL we apply the plugin using the legacy 'apply' style.
apply(plugin = "com.google.gms.google-services")

// Optionally include Firebase Android BOM and any native Android Firebase dependencies.
// Flutter plugins handle native dependencies for the Dart side, but adding the BOM here
// ensures version alignment if you add native Firebase SDKs in future.

// dependencies {
//     implementation(platform("com.google.firebase:firebase-bom:32.2.0"))
//     // Add specific native libs here if needed, e.g.:
//     // implementation("com.google.firebase:firebase-analytics-ktx")
// }
