package com.jarvis.assistant.data

import android.content.Context
import com.jarvis.assistant.data.chat.ChatRepository
import com.jarvis.assistant.data.reminders.AppDatabase
import com.jarvis.assistant.data.reminders.ReminderRepository
import com.jarvis.assistant.data.reminders.ReminderScheduler
import com.jarvis.assistant.data.settings.SettingsRepository

/** Hand-rolled dependency container shared by every screen's ViewModel. */
class AppContainer(context: Context) {
    val settingsRepository = SettingsRepository(context)
    val chatRepository = ChatRepository(settingsRepository)

    private val database = AppDatabase.getInstance(context)
    private val reminderScheduler = ReminderScheduler(context)
    val reminderRepository = ReminderRepository(database.reminderDao(), reminderScheduler)
}
