package com.jarvis.assistant.data.chat

import com.jarvis.assistant.data.settings.SettingsRepository

class ChatRepository(
    private val settingsRepository: SettingsRepository,
    private val apiService: ClaudeApiService = ClaudeApiService()
) {
    suspend fun sendMessage(history: List<ChatMessage>): Result<String> {
        val apiKey = settingsRepository.apiKey
            ?: return Result.failure(IllegalStateException("Add your Anthropic API key in Settings first."))

        return runCatching {
            apiService.sendMessage(
                apiKey = apiKey,
                model = settingsRepository.model,
                systemPrompt = SYSTEM_PROMPT,
                history = history
            )
        }
    }

    companion object {
        private const val SYSTEM_PROMPT =
            "You are Jarvis, a concise, helpful voice assistant running on the user's phone. " +
                "Keep replies short and conversational, since they may be read aloud by " +
                "text-to-speech. Avoid markdown formatting."
    }
}
