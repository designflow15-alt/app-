package com.jarvis.assistant.ui.chat

import android.app.Application
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.jarvis.assistant.JarvisApplication
import com.jarvis.assistant.data.chat.ChatMessage
import com.jarvis.assistant.data.chat.ChatRole
import com.jarvis.assistant.data.settings.SettingsRepository
import com.jarvis.assistant.voice.SpeechRecognizerManager
import com.jarvis.assistant.voice.TextToSpeechManager
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch

data class ChatUiState(
    val messages: List<ChatMessage> = emptyList(),
    val inputText: String = "",
    val isSending: Boolean = false,
    val isListening: Boolean = false,
    val isSpeaking: Boolean = false,
    val statusMessage: String? = null
)

class ChatViewModel(app: Application) : AndroidViewModel(app) {

    private val container = (app as JarvisApplication).container
    private val settingsRepository: SettingsRepository = container.settingsRepository
    private val speechRecognizer = SpeechRecognizerManager(app)
    private val textToSpeech = TextToSpeechManager(app).apply {
        setOnSpeakingStateChanged { speaking -> _uiState.update { it.copy(isSpeaking = speaking) } }
    }

    private val _uiState = MutableStateFlow(ChatUiState())
    val uiState: StateFlow<ChatUiState> = _uiState.asStateFlow()

    fun onInputChanged(text: String) {
        _uiState.update { it.copy(inputText = text) }
    }

    fun sendCurrentInput() {
        val text = _uiState.value.inputText.trim()
        if (text.isEmpty() || _uiState.value.isSending) return

        _uiState.update {
            it.copy(
                messages = it.messages + ChatMessage(ChatRole.USER, text),
                inputText = "",
                isSending = true,
                statusMessage = null
            )
        }

        viewModelScope.launch {
            val history = _uiState.value.messages
            container.chatRepository.sendMessage(history).fold(
                onSuccess = { reply ->
                    _uiState.update {
                        it.copy(
                            messages = it.messages + ChatMessage(ChatRole.ASSISTANT, reply),
                            isSending = false
                        )
                    }
                    if (settingsRepository.voiceReplyEnabled) {
                        textToSpeech.speak(reply)
                    }
                },
                onFailure = { error ->
                    _uiState.update {
                        it.copy(
                            messages = it.messages + ChatMessage(
                                role = ChatRole.ASSISTANT,
                                content = error.message ?: "Something went wrong.",
                                isError = true
                            ),
                            isSending = false
                        )
                    }
                }
            )
        }
    }

    fun startListening() {
        textToSpeech.stop()
        speechRecognizer.startListening(
            onResult = { text ->
                _uiState.update { it.copy(inputText = text) }
                sendCurrentInput()
            },
            onError = { message -> _uiState.update { it.copy(statusMessage = message, isListening = false) } },
            onListeningStateChanged = { listening -> _uiState.update { it.copy(isListening = listening) } }
        )
    }

    fun stopListening() {
        speechRecognizer.stopListening()
        _uiState.update { it.copy(isListening = false) }
    }

    override fun onCleared() {
        speechRecognizer.stopListening()
        textToSpeech.shutdown()
        super.onCleared()
    }
}
