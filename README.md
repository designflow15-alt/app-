# Jarvis

A native Android voice assistant. Talk or type to Jarvis, hear it reply out loud,
and let it keep reminders for you — all running on-device against your own
Anthropic API key (no backend server required).

## Features

- **Chat** — text or voice input (Android `SpeechRecognizer`), replies from
  Claude via the Anthropic Messages API, spoken back with on-device
  text-to-speech.
- **Reminders** — pick a title and a date/time; Jarvis schedules a system
  alarm (`AlarmManager`) and shows a notification when it fires, even if the
  app isn't running. Reminders persist locally in a Room database and survive
  device reboots.
- **Settings** — store your Anthropic API key (encrypted on-device with
  `EncryptedSharedPreferences` / Android Keystore), pick a model, and toggle
  spoken replies.

## Project layout

```
app/src/main/java/com/jarvis/assistant/
├── JarvisApplication.kt        # app entry point, notification channel, DI container
├── MainActivity.kt
├── data/
│   ├── AppContainer.kt         # hand-rolled dependency container
│   ├── chat/                   # ChatMessage, Anthropic API client, ChatRepository
│   ├── reminders/               # Room entity/DAO/DB, AlarmManager scheduler, receivers
│   └── settings/                # encrypted API key + model storage
├── voice/                       # SpeechRecognizer + TextToSpeech wrappers
├── navigation/                  # bottom-nav NavHost (Chat / Reminders / Settings)
└── ui/                          # Jetpack Compose screens + Material3 theme
```

## Building it

This repo ships the app's Kotlin/Compose source and Gradle build files (no
prebuilt wrapper jar or SDK — those come from Android Studio). To build:

1. Open the project root in **Android Studio** (Hedgehog/2023.1 or newer).
   Studio will generate the Gradle wrapper jar and sync dependencies
   automatically.
2. Make sure the Android SDK has platform **34** and build-tools installed
   (Studio will prompt you if not).
3. Run the `app` configuration on a device or emulator running **Android 8.0
   (API 26)** or newer.

Or from the command line once you have a JDK 17 and the Android SDK set up:

```bash
sdkmanager "platforms;android-34" "build-tools;34.0.0"
./gradlew assembleDebug
```

## Setting up Jarvis on your phone

1. Get an Anthropic API key from [console.anthropic.com](https://console.anthropic.com).
2. Install the app and open **Settings** → paste the key → pick a model → **Save**.
3. Go to **Chat**, tap the mic (grant the microphone permission when asked)
   and talk, or just type.
4. Go to **Reminders** → **+** to schedule a reminder; grant the notification
   permission when prompted so Jarvis can alert you.

The API key never leaves the device except in direct HTTPS calls to
`api.anthropic.com` — there's no intermediary server.

## Permissions used

| Permission | Why |
|---|---|
| `INTERNET` | Talk to the Anthropic API |
| `RECORD_AUDIO` | Voice input via `SpeechRecognizer` |
| `POST_NOTIFICATIONS` | Show reminder alerts (Android 13+) |
| `SCHEDULE_EXACT_ALARM` / `USE_EXACT_ALARM` | Fire reminders at the exact time picked |
| `RECEIVE_BOOT_COMPLETED` | Re-arm reminders after a restart |
