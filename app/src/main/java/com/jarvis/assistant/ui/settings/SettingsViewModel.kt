package com.jarvis.assistant.ui.settings

import android.app.Application
import androidx.lifecycle.AndroidViewModel
import com.jarvis.assistant.JarvisApplication
import com.jarvis.assistant.data.settings.SettingsRepository
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update

data class SettingsUiState(
    val apiKey: String = "",
    val model: String = SettingsRepository.DEFAULT_MODEL,
    val voiceReplyEnabled: Boolean = true,
    val saved: Boolean = false
)

class SettingsViewModel(app: Application) : AndroidViewModel(app) {

    private val repository: SettingsRepository = (app as JarvisApplication).container.settingsRepository

    private val _uiState = MutableStateFlow(
        SettingsUiState(
            apiKey = repository.apiKey.orEmpty(),
            model = repository.model,
            voiceReplyEnabled = repository.voiceReplyEnabled
        )
    )
    val uiState: StateFlow<SettingsUiState> = _uiState.asStateFlow()

    fun onApiKeyChanged(value: String) {
        _uiState.update { it.copy(apiKey = value, saved = false) }
    }

    fun onModelSelected(value: String) {
        _uiState.update { it.copy(model = value, saved = false) }
    }

    fun onVoiceReplyToggled(enabled: Boolean) {
        _uiState.update { it.copy(voiceReplyEnabled = enabled, saved = false) }
    }

    fun save() {
        val state = _uiState.value
        repository.apiKey = state.apiKey.trim()
        repository.model = state.model
        repository.voiceReplyEnabled = state.voiceReplyEnabled
        _uiState.update { it.copy(saved = true) }
    }
}
