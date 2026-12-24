-dontwarn com.clevertap.android.pushtemplates.PushTemplateNotificationHandler
-dontwarn com.clevertap.android.pushtemplates.TemplateRenderer$Companion
-dontwarn com.clevertap.android.pushtemplates.TemplateRenderer
# Launch configs are looked up by reflection so the plugin compiles against clevertap-react-native < 4.4.0.
-keep class com.clevertap.react.CleverTapLaunchConfig { public <init>(...); }
-keep class com.clevertap.react.CleverTapRnAPI { public static void initReactNativeIntegration(...); }
