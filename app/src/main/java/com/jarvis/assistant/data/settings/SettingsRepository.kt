package com.jarvis.assistant.data.settings

import android.content.Context
import android.content.SharedPreferences
import androidx.security.crypto.EncryptedSharedPreferences
import androidx.security.crypto.MasterKey

/**
 * Stores the user's Anthropic API key and model choice in an
 * EncryptedSharedPreferences file backed by the Android Keystore, so the
 * key never sits on disk in plain text.
 */
class SettingsRepository(context: Context) {

    private val prefs: SharedPreferences = run {
        val masterKey = MasterKey.Builder(context)
            .setKeyScheme(MasterKey.KeyScheme.AES256_GCM)
            .build()

        EncryptedSharedPreferences.create(
            context,
            PREFS_FILE_NAME,
            masterKey,
            EncryptedSharedPreferences.PrefKeyEncryptionScheme.AES256_SIV,
            EncryptedSharedPreferences.PrefValueEncryptionScheme.AES256_GCM
        )
    }

    var apiKey: String?
        get() = prefs.getString(KEY_API_KEY, null)?.takeIf { it.isNotBlank() }
        set(value) = prefs.edit().putString(KEY_API_KEY, value).apply()

    var model: String
        get() = prefs.getString(KEY_MODEL, DEFAULT_MODEL) ?: DEFAULT_MODEL
        set(value) = prefs.edit().putString(KEY_MODEL, value).apply()

    var voiceReplyEnabled: Boolean
        get() = prefs.getBoolean(KEY_VOICE_REPLY, true)
        set(value) = prefs.edit().putBoolean(KEY_VOICE_REPLY, value).apply()

    companion object {
        const val DEFAULT_MODEL = "claude-sonnet-5"
        val AVAILABLE_MODELS = listOf(
            "claude-opus-5",
            "claude-sonnet-5",
            "claude-fable-5-1",
            "claude-haiku-4-5-20251001"
        )

        private const val PREFS_FILE_NAME = "jarvis_secure_prefs"
        private const val KEY_API_KEY = "api_key"
        private const val KEY_MODEL = "model"
        private const val KEY_VOICE_REPLY = "voice_reply_enabled"
    }
}
