package com.jarvis.assistant.ui.reminders

import android.app.Application
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.jarvis.assistant.JarvisApplication
import com.jarvis.assistant.data.reminders.Reminder
import com.jarvis.assistant.data.reminders.ReminderRepository
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch

class RemindersViewModel(app: Application) : AndroidViewModel(app) {

    private val repository: ReminderRepository = (app as JarvisApplication).container.reminderRepository

    val reminders: StateFlow<List<Reminder>> = repository.observeAll()
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5_000), emptyList())

    fun addReminder(title: String, triggerAtMillis: Long) {
        if (title.isBlank()) return
        viewModelScope.launch { repository.addReminder(title.trim(), triggerAtMillis) }
    }

    fun deleteReminder(reminder: Reminder) {
        viewModelScope.launch { repository.deleteReminder(reminder) }
    }

    fun markCompleted(reminder: Reminder) {
        viewModelScope.launch { repository.markCompleted(reminder) }
    }
}
