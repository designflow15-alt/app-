package com.jarvis.assistant.navigation

import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Alarm
import androidx.compose.material.icons.filled.Chat
import androidx.compose.material.icons.filled.Settings
import androidx.compose.material3.Icon
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.navigation.NavDestination.Companion.hierarchy
import androidx.navigation.NavGraph.Companion.findStartDestination
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.currentBackStackEntryAsState
import androidx.navigation.compose.rememberNavController
import com.jarvis.assistant.ui.chat.ChatScreen
import com.jarvis.assistant.ui.reminders.RemindersScreen
import com.jarvis.assistant.ui.settings.SettingsScreen

private sealed class JarvisDestination(val route: String, val label: String) {
    data object Chat : JarvisDestination("chat", "Chat")
    data object Reminders : JarvisDestination("reminders", "Reminders")
    data object Settings : JarvisDestination("settings", "Settings")
}

private val bottomBarDestinations = listOf(
    JarvisDestination.Chat,
    JarvisDestination.Reminders,
    JarvisDestination.Settings
)

@Composable
fun JarvisNavGraph() {
    val navController = rememberNavController()

    Scaffold(
        bottomBar = {
            NavigationBar {
                val backStackEntry by navController.currentBackStackEntryAsState()
                val currentDestination = backStackEntry?.destination

                bottomBarDestinations.forEach { destination ->
                    val selected = currentDestination?.hierarchy?.any { it.route == destination.route } == true
                    NavigationBarItem(
                        selected = selected,
                        onClick = {
                            navController.navigate(destination.route) {
                                popUpTo(navController.graph.findStartDestination().id) { saveState = true }
                                launchSingleTop = true
                                restoreState = true
                            }
                        },
                        icon = {
                            Icon(
                                imageVector = when (destination) {
                                    JarvisDestination.Chat -> Icons.Filled.Chat
                                    JarvisDestination.Reminders -> Icons.Filled.Alarm
                                    JarvisDestination.Settings -> Icons.Filled.Settings
                                },
                                contentDescription = destination.label
                            )
                        },
                        label = { Text(destination.label) }
                    )
                }
            }
        }
    ) { padding ->
        NavHost(
            navController = navController,
            startDestination = JarvisDestination.Chat.route,
            modifier = Modifier.padding(padding)
        ) {
            composable(JarvisDestination.Chat.route) { ChatScreen() }
            composable(JarvisDestination.Reminders.route) { RemindersScreen() }
            composable(JarvisDestination.Settings.route) { SettingsScreen() }
        }
    }
}
