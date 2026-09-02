package com.jarvis.assistant.data.reminders

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import com.jarvis.assistant.JarvisApplication
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch

/** Re-arms every pending reminder after the device reboots (alarms don't survive a restart). */
class BootRescheduleReceiver : BroadcastReceiver() {

    override fun onReceive(context: Context, intent: Intent) {
        if (intent.action != Intent.ACTION_BOOT_COMPLETED) return

        val pendingResult = goAsync()
        val app = context.applicationContext as JarvisApplication
        val repository = app.container.reminderRepository

        CoroutineScope(Dispatchers.IO).launch {
            try {
                repository.rescheduleAllPending()
            } finally {
                pendingResult.finish()
            }
        }
    }
}
