package com.jarvis.assistant.voice

import android.content.Context
import android.speech.tts.TextToSpeech
import android.speech.tts.UtteranceProgressListener
import java.util.Locale
import java.util.UUID

/** Thin wrapper around [TextToSpeech] that speaks Jarvis's replies aloud. */
class TextToSpeechManager(context: Context) {

    private var isReady = false
    private var pendingText: String? = null
    private lateinit var tts: TextToSpeech

    init {
        tts = TextToSpeech(context.applicationContext) { status ->
            isReady = status == TextToSpeech.SUCCESS
            if (isReady) {
                tts.language = Locale.getDefault()
                pendingText?.let { speak(it) }
                pendingText = null
            }
        }
    }

    fun speak(text: String) {
        if (text.isBlank()) return
        if (!isReady) {
            pendingText = text
            return
        }
        tts.speak(text, TextToSpeech.QUEUE_FLUSH, null, UUID.randomUUID().toString())
    }

    fun stop() {
        if (isReady) tts.stop()
    }

    fun shutdown() {
        if (isReady) tts.stop()
        tts.shutdown()
    }

    fun setOnSpeakingStateChanged(onStateChanged: (Boolean) -> Unit) {
        tts.setOnUtteranceProgressListener(object : UtteranceProgressListener() {
            override fun onStart(utteranceId: String?) = onStateChanged(true)
            override fun onDone(utteranceId: String?) = onStateChanged(false)
            @Deprecated("Deprecated in Java")
            override fun onError(utteranceId: String?) = onStateChanged(false)
        })
    }
}
