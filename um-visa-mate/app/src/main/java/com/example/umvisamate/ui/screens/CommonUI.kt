package com.example.umvisamate.ui.screens

import androidx.compose.animation.*
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.umvisamate.ui.theme.UMBlue

enum class StudentTab { HOME, DOCUMENTS, PAYMENT, CONTACT }

@Composable
fun HeaderView(
    isDark: Boolean,
    onToggleTheme: () -> Unit,
    onLogout: () -> Unit
) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .padding(20.dp),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically
    ) {
        Column {
            Text(
                "UM VISA",
                fontWeight = FontWeight.Black,
                fontSize = 20.sp,
                color = if (isDark) Color(0xFF60A5FA) else UMBlue
            )
            Text(
                "Student Portal",
                fontSize = 11.sp,
                color = Color.Gray,
                letterSpacing = 1.sp
            )
        }
        
        Row(verticalAlignment = Alignment.CenterVertically) {
            IconButton(onClick = onToggleTheme) {
                Icon(
                    if (isDark) Icons.Default.WbSunny else Icons.Default.NightlightRound,
                    null,
                    tint = if (isDark) Color.White else UMBlue
                )
            }
            IconButton(onClick = onLogout) {
                Icon(Icons.Default.Logout, null, tint = Color.Gray)
            }
        }
    }
}

@Composable
fun ChecklistItem(label: String, isDone: Boolean, isDark: Boolean) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .padding(vertical = 8.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Icon(
            imageVector = if (isDone) Icons.Default.CheckCircle else Icons.Default.RadioButtonUnchecked,
            contentDescription = null,
            tint = if (isDone) Color(0xFF34D399) else Color.Gray,
            modifier = Modifier.size(20.dp)
        )
        Spacer(modifier = Modifier.width(12.dp))
        Text(
            label,
            fontSize = 14.sp,
            color = if (isDark) Color.White.copy(alpha = 0.8f) else Color.Black.copy(alpha = 0.8f),
            fontWeight = if (isDone) FontWeight.Medium else FontWeight.Normal
        )
    }
}

@Composable
fun ContactView(isDark: Boolean) {
    Column(modifier = Modifier.fillMaxSize().padding(24.dp)) {
        Text("Support Center", fontWeight = FontWeight.Bold, fontSize = 24.sp, color = if (isDark) Color.White else Color.Black)
        Spacer(Modifier.height(32.dp))
        
        ContactCard("International Student Centre", "isc@um.edu.my", Icons.Default.Email, isDark)
        Spacer(Modifier.height(16.dp))
        ContactCard("Visa Helpdesk", "+60 3-7967 7022", Icons.Default.Phone, isDark)
    }
}

@Composable
fun ContactCard(title: String, detail: String, icon: androidx.compose.ui.graphics.vector.ImageVector, isDark: Boolean) {
    Card(
        modifier = Modifier.fillMaxWidth(),
        shape = RoundedCornerShape(16.dp),
        colors = CardDefaults.cardColors(containerColor = if (isDark) Color(0xFF1E293B) else Color.White)
    ) {
        Row(Modifier.padding(20.dp), verticalAlignment = Alignment.CenterVertically) {
            Surface(modifier = Modifier.size(40.dp), shape = CircleShape, color = UMBlue.copy(alpha=0.1f)) {
                Box(contentAlignment = Alignment.Center) { Icon(icon, null, tint = UMBlue, modifier = Modifier.size(20.dp)) }
            }
            Spacer(Modifier.width(16.dp))
            Column {
                Text(title, fontWeight = FontWeight.Bold, fontSize = 14.sp)
                Text(detail, fontSize = 13.sp, color = Color.Gray)
            }
        }
    }
}
