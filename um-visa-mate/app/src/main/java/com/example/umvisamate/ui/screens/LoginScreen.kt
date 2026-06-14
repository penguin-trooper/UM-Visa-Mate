package com.example.umvisamate.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.text.input.VisualTransformation
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.umvisamate.data.FirebaseRepository
import com.example.umvisamate.model.UserRole
import com.example.umvisamate.ui.theme.UMBlue
import kotlinx.coroutines.launch

@Composable
fun LoginScreen(
    isDark: Boolean,
    onLoginSuccess: (UserRole) -> Unit,
    toggleTheme: () -> Unit
) {
    var email by remember { mutableStateOf("") }
    var password by remember { mutableStateOf("") }
    var isLoading by remember { mutableStateOf(false) }
    var showPassword by remember { mutableStateOf(false) }
    var error by remember { mutableStateOf<String?>(null) }
    
    val scope = rememberCoroutineScope()
    
    val backgroundColor = if (isDark) Color(0xFF020617) else Color(0xFFF1F5F9)
    val cardColor = if (isDark) Color(0xFF1E293B) else Color.White
    val textColor = if (isDark) Color.White else Color(0xFF1E3A8A)
    val subTextColor = if (isDark) Color(0xFF94A3B8) else Color(0xFF64748B)

    fun handleLogin(e: String, p: String) {
        if (isLoading) return
        scope.launch {
            try {
                isLoading = true
                error = null
                val role = FirebaseRepository.login(e, p)
                onLoginSuccess(role)
            } catch (ex: Exception) {
                error = ex.message
                isLoading = false
            }
        }
    }

    Box(modifier = Modifier.fillMaxSize()) {
        // Main Content - Scrolling disabled for stability if not needed
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(horizontal = 24.dp),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            Spacer(modifier = Modifier.height(80.dp))
            
            Text(
                text = "UM VISA Mate",
                fontSize = 32.sp,
                fontWeight = FontWeight.Black,
                color = if (isDark) Color(0xFF60A5FA) else Color(0xFF1E3A8A)
            )
            Text(
                text = "Official Renewal Portal",
                fontSize = 12.sp,
                color = subTextColor,
                letterSpacing = 2.sp
            )

            Spacer(modifier = Modifier.height(40.dp))

            // Simplified Login Card (No elevation)
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .background(cardColor, RoundedCornerShape(24.dp))
                    .padding(20.dp),
                horizontalAlignment = Alignment.CenterHorizontally
            ) {
                Text("Sign In", fontSize = 18.sp, fontWeight = FontWeight.Bold, color = textColor)
                Spacer(modifier = Modifier.height(16.dp))

                OutlinedTextField(
                    value = email,
                    onValueChange = { email = it; error = null },
                    label = { Text("Email Address") },
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(8.dp),
                    colors = OutlinedTextFieldDefaults.colors(focusedBorderColor = UMBlue)
                )

                Spacer(modifier = Modifier.height(12.dp))

                OutlinedTextField(
                    value = password,
                    onValueChange = { password = it; error = null },
                    label = { Text("Password") },
                    visualTransformation = if (showPassword) VisualTransformation.None else PasswordVisualTransformation(),
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(8.dp),
                    colors = OutlinedTextFieldDefaults.colors(focusedBorderColor = UMBlue)
                )

                if (error != null) {
                    Text(text = error!!, color = Color.Red, fontSize = 11.sp, modifier = Modifier.padding(top = 8.dp))
                }

                Spacer(modifier = Modifier.height(24.dp))

                Button(
                    onClick = { handleLogin(email, password) },
                    modifier = Modifier.fillMaxWidth().height(48.dp),
                    shape = RoundedCornerShape(8.dp),
                    colors = ButtonDefaults.buttonColors(containerColor = if (isDark) Color(0xFF3B82F6) else Color(0xFF1E3A8A)),
                    enabled = !isLoading
                ) {
                    if (isLoading) CircularProgressIndicator(modifier = Modifier.size(20.dp), color = Color.White) else Text("Sign In")
                }

                Spacer(modifier = Modifier.height(32.dp))
                
                // Quick Portal Access
                QuickPortalItem("Faculty Portal", "faculty@um.edu.my", isDark) { handleLogin("faculty@um.edu.my", "123456") }
                QuickPortalItem("Officer Portal", "officer@um.edu.my", isDark) { handleLogin("officer@um.edu.my", "123456") }
            }
        }

        // Simple Toggle
        IconButton(
            onClick = toggleTheme,
            modifier = Modifier.align(Alignment.TopEnd).padding(16.dp)
        ) {
            Icon(if (isDark) Icons.Default.WbSunny else Icons.Default.NightlightRound, null, tint = UMBlue)
        }
    }
}

@Composable
fun QuickPortalItem(title: String, email: String, isDark: Boolean, onClick: () -> Unit) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .padding(vertical = 4.dp)
            .clip(RoundedCornerShape(8.dp))
            .background((if (isDark) Color(0xFF334155) else Color(0xFFF1F5F9)).copy(alpha = 0.5f))
            .clickable { onClick() }
            .padding(12.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Box(Modifier.size(8.dp).background(UMBlue, CircleShape))
        Spacer(Modifier.width(12.dp))
        Column {
            Text(title, fontSize = 13.sp, fontWeight = FontWeight.Bold, color = if (isDark) Color.White else Color.Black)
            Text(email, fontSize = 10.sp, color = Color.Gray)
        }
    }
}
