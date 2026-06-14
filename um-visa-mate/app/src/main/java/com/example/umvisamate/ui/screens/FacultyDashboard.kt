package com.example.umvisamate.ui.screens

import android.net.Uri
import android.util.Log
import android.widget.Toast
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.animation.*
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.Logout
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.umvisamate.data.FirebaseRepository
import com.example.umvisamate.model.ApplicationStatus
import com.example.umvisamate.model.StudentApplication
import com.example.umvisamate.ui.theme.UMBlue
import kotlinx.coroutines.launch

@OptIn(ExperimentalAnimationApi::class, ExperimentalMaterial3Api::class)
@Composable
fun FacultyDashboard(
    isDark: Boolean,
    onLogout: () -> Unit,
    toggleTheme: () -> Unit
) {
    var rawApplications by remember { mutableStateOf<List<StudentApplication>>(emptyList()) }
    var isLoading by remember { mutableStateOf(true) }
    var errorMessage by remember { mutableStateOf<String?>(null) }
    val scope = rememberCoroutineScope()
    
    val bgColor = if (isDark) Color(0xFF020617) else Color(0xFFF1F5F9)
    val cardBg = if (isDark) Color(0xFF0F172A) else Color.White
    val surfaceColor = if (isDark) Color(0xFF1E293B) else Color(0xFFF8FAFC)

    fun loadData() {
        scope.launch {
            isLoading = true
            errorMessage = null
            try {
                // Fetch all and let UI filter by state
                rawApplications = FirebaseRepository.getAllApplications()
            } catch (e: Exception) {
                errorMessage = "Connection Error"
            } finally {
                isLoading = false
            }
        }
    }

    LaunchedEffect(Unit) { loadData() }

    // Logic: Only show students who are explicitly waiting for faculty action
    val waitingApps = rawApplications.filter { it.status == ApplicationStatus.WAITING_FACULTY }

    Scaffold(
        topBar = {
            TopAppBar(
                title = { Text("Faculty Portal", fontWeight = FontWeight.Bold) },
                colors = TopAppBarDefaults.topAppBarColors(
                    containerColor = bgColor,
                    titleContentColor = if (isDark) Color(0xFF60A5FA) else UMBlue
                ),
                actions = {
                    IconButton(onClick = toggleTheme) { 
                        Icon(if (isDark) Icons.Default.WbSunny else Icons.Default.NightlightRound, null, tint = if (isDark) Color.White else Color.Black) 
                    }
                    IconButton(onClick = { scope.launch { FirebaseRepository.signOut(); onLogout() } }) { 
                        Icon(Icons.AutoMirrored.Filled.Logout, null, tint = Color.Gray) 
                    }
                }
            )
        }
    ) { padding ->
        Column(modifier = Modifier.padding(padding).fillMaxSize().background(bgColor)) {
            Row(modifier = Modifier.padding(20.dp), verticalAlignment = Alignment.CenterVertically) {
                Icon(Icons.Default.AccessTime, null, tint = if (isDark) Color(0xFF60A5FA) else UMBlue, modifier = Modifier.size(20.dp))
                Spacer(Modifier.width(8.dp))
                Text("Pending Student Requests", fontSize = 18.sp, fontWeight = FontWeight.Bold, color = if (isDark) Color(0xFF60A5FA) else UMBlue)
            }

            if (isLoading) {
                Box(Modifier.fillMaxSize(), contentAlignment = Alignment.Center) { CircularProgressIndicator(color = UMBlue) }
            } else if (errorMessage != null) {
                Box(Modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
                    Button(onClick = { loadData() }) { Text("Retry Connection") }
                }
            } else {
                LazyColumn(contentPadding = PaddingValues(16.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) {
                    if (waitingApps.isEmpty()) {
                        item { Box(Modifier.fillParentMaxHeight(0.6f).fillMaxWidth(), contentAlignment = Alignment.Center) { Text("No pending requests.", color = Color.Gray) } }
                    }
                    items(waitingApps) { app ->
                        FacultyRequestCard(app, isDark, cardBg, surfaceColor, onRefresh = { loadData() })
                    }
                }
            }
        }
    }
}

@Composable
fun FacultyRequestCard(app: StudentApplication, isDark: Boolean, cardBg: Color, surfaceColor: Color, onRefresh: () -> Unit) {
    val scope = rememberCoroutineScope()
    val context = LocalContext.current
    
    // Track document counts
    val docsUploaded = listOf(app.facultyConfirmationUrl, app.facultyTranscriptUrl, app.facultyAttendanceUrl).count { it != null }
    val docsPending = 3 - docsUploaded

    Card(
        modifier = Modifier.fillMaxWidth(),
        shape = RoundedCornerShape(20.dp),
        colors = CardDefaults.cardColors(containerColor = cardBg)
    ) {
        Column(modifier = Modifier.padding(20.dp)) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Surface(modifier = Modifier.size(48.dp), shape = CircleShape, color = Color(0xFF334155).copy(alpha = 0.5f)) {
                    Box(contentAlignment = Alignment.Center) {
                        Text(if (app.name.isNotEmpty()) app.name.take(1).uppercase() else "S", color = Color(0xFFFBBF24), fontWeight = FontWeight.Bold, fontSize = 18.sp)
                    }
                }
                Spacer(Modifier.width(16.dp))
                Column {
                    Text(app.name, fontWeight = FontWeight.Bold, fontSize = 16.sp, color = if (isDark) Color.White else Color.Black)
                    Text(app.email, fontSize = 12.sp, color = Color.Gray)
                    if (docsPending > 0) {
                        Surface(modifier = Modifier.padding(top = 4.dp), color = Color(0xFF78350F).copy(alpha = 0.2f), shape = RoundedCornerShape(4.dp)) {
                            Row(modifier = Modifier.padding(horizontal = 6.dp, vertical = 2.dp), verticalAlignment = Alignment.CenterVertically) {
                                Icon(Icons.Default.ErrorOutline, null, tint = Color(0xFFFBBF24), modifier = Modifier.size(12.dp))
                                Spacer(Modifier.width(4.dp))
                                Text("$docsPending Documents Pending", color = Color(0xFFFBBF24), fontSize = 10.sp, fontWeight = FontWeight.Bold)
                            }
                        }
                    } else {
                        Surface(modifier = Modifier.padding(top = 4.dp), color = Color(0xFF065F46).copy(alpha = 0.2f), shape = RoundedCornerShape(4.dp)) {
                            Text("All Documents Ready", color = Color(0xFF34D399), fontSize = 10.sp, fontWeight = FontWeight.Bold, modifier = Modifier.padding(horizontal = 6.dp, vertical = 2.dp))
                        }
                    }
                }
            }

            Spacer(Modifier.height(24.dp))

            Surface(color = surfaceColor, shape = RoundedCornerShape(12.dp), modifier = Modifier.fillMaxWidth()) {
                Column(modifier = Modifier.padding(8.dp)) {
                    FacultyDocSlot("Confirmation Letter", app.facultyConfirmationUrl != null, isDark) { data ->
                        scope.launch {
                            val url = FirebaseRepository.uploadFacultyFile(app.uid, "confirmation", data)
                            FirebaseRepository.updateApplication(app.uid) { current ->
                                val updated = current.copy(facultyConfirmationUrl = url)
                                if (updated.facultyTranscriptUrl != null && updated.facultyAttendanceUrl != null) {
                                    updated.copy(status = ApplicationStatus.DOCUMENTS_PENDING, facultyApproved = true)
                                } else updated
                            }
                            onRefresh()
                            Toast.makeText(context, "Confirmation Uploaded", Toast.LENGTH_SHORT).show()
                        }
                    }
                    Divider(color = Color.Gray.copy(alpha = 0.1f))
                    FacultyDocSlot("Latest Transcript", app.facultyTranscriptUrl != null, isDark) { data ->
                        scope.launch {
                            val url = FirebaseRepository.uploadFacultyFile(app.uid, "transcript", data)
                            FirebaseRepository.updateApplication(app.uid) { current ->
                                val updated = current.copy(facultyTranscriptUrl = url)
                                if (updated.facultyConfirmationUrl != null && updated.facultyAttendanceUrl != null) {
                                    updated.copy(status = ApplicationStatus.DOCUMENTS_PENDING, facultyApproved = true)
                                } else updated
                            }
                            onRefresh()
                            Toast.makeText(context, "Transcript Uploaded", Toast.LENGTH_SHORT).show()
                        }
                    }
                    Divider(color = Color.Gray.copy(alpha = 0.1f))
                    FacultyDocSlot("Attendance Report", app.facultyAttendanceUrl != null, isDark) { data ->
                        scope.launch {
                            val url = FirebaseRepository.uploadFacultyFile(app.uid, "attendance", data)
                            FirebaseRepository.updateApplication(app.uid) { current ->
                                val updated = current.copy(facultyAttendanceUrl = url)
                                if (updated.facultyConfirmationUrl != null && updated.facultyTranscriptUrl != null) {
                                    updated.copy(status = ApplicationStatus.DOCUMENTS_PENDING, facultyApproved = true)
                                } else updated
                            }
                            onRefresh()
                            Toast.makeText(context, "Attendance Uploaded", Toast.LENGTH_SHORT).show()
                        }
                    }
                }
            }
        }
    }
}

@Composable
fun FacultyDocSlot(label: String, isUploaded: Boolean, isDark: Boolean, onUpload: (ByteArray) -> Unit) {
    val context = LocalContext.current
    var isUploading by remember { mutableStateOf(false) }
    val launcher = rememberLauncherForActivityResult(ActivityResultContracts.GetContent()) { uri ->
        uri?.let { 
            isUploading = true
            val bytes = context.contentResolver.openInputStream(it)?.readBytes()
            if (bytes != null) onUpload(bytes)
            isUploading = false
        }
    }

    Row(modifier = Modifier.fillMaxWidth().padding(12.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.SpaceBetween) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            Icon(Icons.Default.Description, null, tint = if (isUploaded) Color(0xFF34D399) else Color.Gray, modifier = Modifier.size(18.dp))
            Spacer(Modifier.width(12.dp))
            Text(label, fontSize = 13.sp, color = if (isDark) Color.White.copy(alpha = 0.8f) else Color.Black.copy(alpha = 0.8f))
        }
        
        if (isUploading) {
            CircularProgressIndicator(modifier = Modifier.size(20.dp), strokeWidth = 2.dp)
        } else {
            Surface(
                modifier = Modifier.height(32.dp),
                shape = RoundedCornerShape(8.dp),
                color = if (isUploaded) Color(0xFF065F46).copy(alpha=0.5f) else (if (isDark) Color(0xFF334155) else Color(0xFFE2E8F0)),
                onClick = { launcher.launch("*/*") }
            ) {
                Box(Modifier.padding(horizontal = 16.dp), contentAlignment = Alignment.Center) {
                    Text(if (isUploaded) "Update" else "Upload", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = if (isUploaded) Color(0xFF34D399) else (if (isDark) Color.White else Color.Black))
                }
            }
        }
    }
}
