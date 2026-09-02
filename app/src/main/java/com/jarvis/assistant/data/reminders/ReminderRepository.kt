package com.jarvis.assistant.data.reminders

import kotlinx.coroutines.flow.Flow

class ReminderRepository(
    private val dao: ReminderDao,
    private val scheduler: ReminderScheduler
) {
    fun observeAll(): Flow<List<Reminder>> = dao.observeAll()

    suspend fun addReminder(title: String, triggerAtMillis: Long) {
        val id = dao.insert(Reminder(title = title, triggerAtMillis = triggerAtMillis))
        scheduler.schedule(Reminder(id = id, title = title, triggerAtMillis = triggerAtMillis))
    }

    suspend fun deleteReminder(reminder: Reminder) {
        scheduler.cancel(reminder.id)
        dao.delete(reminder)
    }

    suspend fun markCompleted(reminder: Reminder) {
        scheduler.cancel(reminder.id)
        dao.update(reminder.copy(isCompleted = true))
    }

    /** Re-arms every still-pending reminder, called after a device reboot. */
    suspend fun rescheduleAllPending() {
        dao.getPending()
            .filter { it.triggerAtMillis > System.currentTimeMillis() }
            .forEach { scheduler.schedule(it) }
    }
}
