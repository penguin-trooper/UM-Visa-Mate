package com.example.umvisamate

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.BackHandler
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.animation.Crossfade
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.Alignment
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.sp
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import com.example.umvisamate.model.UserRole
import com.example.umvisamate.ui.screens.FacultyDashboard
import com.example.umvisamate.ui.screens.LoginScreen
import com.example.umvisamate.ui.screens.OfficerDashboard
import com.example.umvisamate.ui.screens.StudentDashboard
import com.example.umvisamate.ui.theme.UMVisaMateTheme

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        // Removed edge-to-edge to ensure system stability on emulators
        setContent {
            AppContent()
        }
    }
}

@Composable
fun AppContent() {
    var userRole by remember { mutableStateOf<UserRole?>(null) }
    var isDarkMode by remember { mutableStateOf(false) }

    UMVisaMateTheme(darkTheme = isDarkMode) {
        Surface(
            modifier = Modifier.fillMaxSize(),
            color = if (isDarkMode) Color(0xFF020617) else Color(0xFFF1F5F9)
        ) {
            when (userRole) {
                null -> LoginScreen(
                    isDark = isDarkMode,
                    onLoginSuccess = { userRole = it },
                    toggleTheme = { isDarkMode = !isDarkMode }
                )
                UserRole.STUDENT -> StudentDashboard(
                    isDark = isDarkMode,
                    onLogout = { userRole = null },
                    toggleTheme = { isDarkMode = !isDarkMode }
                )
                UserRole.FACULTY -> FacultyDashboard(
                    isDark = isDarkMode,
                    onLogout = { userRole = null },
                    toggleTheme = { isDarkMode = !isDarkMode }
                )
                UserRole.OFFICER -> OfficerDashboard(
                    isDark = isDarkMode,
                    onLogout = { userRole = null },
                    toggleTheme = { isDarkMode = !isDarkMode }
                )
            }
        }
    }
}