package com.jarvis.assistant.data.chat

import java.util.UUID

enum class ChatRole { USER, ASSISTANT }

data class ChatMessage(
    val role: ChatRole,
    val content: String,
    val isError: Boolean = false,
    val id: String = UUID.randomUUID().toString()
)
