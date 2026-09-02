package com.jarvis.assistant.data.reminders

import android.app.AlarmManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.os.Build

/**
 * Wraps AlarmManager so [Reminder]s fire a notification at the right time,
 * even if the app isn't running.
 */
class ReminderScheduler(private val context: Context) {

    private val alarmManager: AlarmManager
        get() = context.getSystemService(Context.ALARM_SERVICE) as AlarmManager

    fun schedule(reminder: Reminder) {
        val pendingIntent = pendingIntentFor(reminder.id, reminder.title)
        val canScheduleExact = Build.VERSION.SDK_INT < Build.VERSION_CODES.S || alarmManager.canScheduleExactAlarms()

        if (canScheduleExact) {
            alarmManager.setExactAndAllowWhileIdle(
                AlarmManager.RTC_WAKEUP,
                reminder.triggerAtMillis,
                pendingIntent
            )
        } else {
            // Fall back to an inexact alarm rather than crashing if the user
            // hasn't granted the "alarms & reminders" permission.
            alarmManager.set(AlarmManager.RTC_WAKEUP, reminder.triggerAtMillis, pendingIntent)
        }
    }

    fun cancel(reminderId: Long) {
        alarmManager.cancel(pendingIntentFor(reminderId, title = null))
    }

    private fun pendingIntentFor(reminderId: Long, title: String?): PendingIntent {
        val intent = Intent(context, ReminderAlarmReceiver::class.java).apply {
            putExtra(ReminderAlarmReceiver.EXTRA_REMINDER_ID, reminderId)
            title?.let { putExtra(ReminderAlarmReceiver.EXTRA_REMINDER_TITLE, it) }
        }
        return PendingIntent.getBroadcast(
            context,
            reminderId.toInt(),
            intent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )
    }
}
