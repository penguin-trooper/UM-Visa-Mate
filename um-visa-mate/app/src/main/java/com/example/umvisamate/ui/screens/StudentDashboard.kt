package com.example.umvisamate.ui.screens

import android.net.Uri
import android.widget.Toast
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.animation.*
import androidx.compose.animation.core.*
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material.icons.outlined.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.scale
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.PathEffect
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import coil.compose.AsyncImage
import com.example.umvisamate.data.FirebaseRepository
import com.example.umvisamate.model.*
import com.example.umvisamate.ui.theme.*
import kotlinx.coroutines.launch

@OptIn(ExperimentalAnimationApi::class)
@Composable
fun StudentDashboard(
    isDark: Boolean,
    onLogout: () -> Unit,
    toggleTheme: () -> Unit
) {
    var activeTab by remember { mutableStateOf(StudentTab.HOME) }
    var application by remember { mutableStateOf<StudentApplication?>(null) }
    var isLoading by remember { mutableStateOf(true) }
    var loadError by remember { mutableStateOf<String?>(null) }
    
    val scope = rememberCoroutineScope()
    val dashboardBg = if (isDark) Color(0xFF020617) else Color(0xFFF8FAFC)

    fun loadData() {
        scope.launch {
            isLoading = true
            loadError = null
            try {
                val app = FirebaseRepository.getMyApplication()
                if (app != null) {
                    application = app
                } else {
                    loadError = "Record not initialized."
                }
            } catch (e: Exception) {
                loadError = "Sync Failed."
            } finally {
                isLoading = false
            }
        }
    }

    LaunchedEffect(Unit) { loadData() }

    Scaffold(
        bottomBar = {
            NavigationBar(
                containerColor = if (isDark) Color(0xFF0F172A) else Color.White,
                tonalElevation = 0.dp // Disabled for performance
            ) {
                StudentTab.values().forEach { tab ->
                    NavigationBarItem(
                        selected = activeTab == tab,
                        onClick = { activeTab = tab },
                        icon = {
                            Icon(
                                imageVector = when (tab) {
                                    StudentTab.HOME -> if (activeTab == tab) Icons.Default.Home else Icons.Outlined.Home
                                    StudentTab.DOCUMENTS -> if (activeTab == tab) Icons.Default.Description else Icons.Outlined.Description 
                                    StudentTab.PAYMENT -> if (activeTab == tab) Icons.Default.Payment else Icons.Outlined.Payment 
                                    StudentTab.CONTACT -> if (activeTab == tab) Icons.Default.Notifications else Icons.Outlined.Notifications
                                },
                                contentDescription = tab.name
                            )
                        },
                        label = { Text(tab.name.lowercase().replaceFirstChar { it.uppercase() }) },
                        colors = NavigationBarItemDefaults.colors(
                            selectedIconColor = if (isDark) Color(0xFF60A5FA) else UMBlue,
                            selectedTextColor = if (isDark) Color(0xFF60A5FA) else UMBlue,
                            indicatorColor = if (isDark) Color(0xFF334155) else Color(0xFFF1F5F9),
                            unselectedIconColor = Color.Gray,
                            unselectedTextColor = Color.Gray
                        )
                    )
                }
            }
        }
    ) { padding ->
        Column(modifier = Modifier.padding(padding).fillMaxSize().background(dashboardBg)) {
            HeaderView(isDark, toggleTheme, onLogout)

            if (isLoading) {
                Box(modifier = Modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
                    CircularProgressIndicator(color = UMBlue)
                }
            } else if (loadError != null) {
                Box(modifier = Modifier.fillMaxSize().padding(24.dp), contentAlignment = Alignment.Center) {
                    Column(horizontalAlignment = Alignment.CenterHorizontally) {
                        Text("Sync Issue", fontWeight = FontWeight.Bold, color = if (isDark) Color.White else Color.Black)
                        Text(loadError!!, color = Color.Gray, textAlign = TextAlign.Center)
                        Spacer(modifier = Modifier.height(16.dp))
                        Button(onClick = { loadData() }, colors = ButtonDefaults.buttonColors(containerColor = UMBlue)) { Text("Retry") }
                    }
                }
            } else if (application != null) {
                // Static Tab Switch (No Animation for performance)
                when (activeTab) {
                    StudentTab.HOME -> HomeView(application!!, isDark) { loadData() }
                    StudentTab.DOCUMENTS -> DocumentsView(application!!, isDark) { loadData() }
                    StudentTab.PAYMENT -> PaymentView(application!!, isDark) { loadData() }
                    StudentTab.CONTACT -> ContactView(isDark)
                }
            }
        }
    }
}

@Composable
fun HomeView(app: StudentApplication, isDark: Boolean, onRefresh: () -> Unit) {
    val scrollState = rememberScrollState()
    val scope = rememberCoroutineScope()
    val context = LocalContext.current

    val isFacultyReady = app.facultyConfirmationUrl != null && 
                          app.facultyTranscriptUrl != null && 
                          app.facultyAttendanceUrl != null

    val isReadyForSubmission = app.passportUrl != null && 
                               app.photoUrl != null && 
                               isFacultyReady && 
                               app.paymentStatus == PaymentStatus.PAID

    Column(modifier = Modifier.fillMaxSize().verticalScroll(scrollState).padding(horizontal = 20.dp)) {
        if (app.status == ApplicationStatus.DOCUMENTS_PENDING) {
            Card(
                modifier = Modifier.fillMaxWidth().padding(vertical = 8.dp),
                colors = CardDefaults.cardColors(containerColor = UMBlue.copy(alpha = 0.1f)),
                shape = RoundedCornerShape(12.dp)
            ) {
                Row(modifier = Modifier.padding(16.dp), verticalAlignment = Alignment.CenterVertically) {
                    Icon(Icons.Default.Info, null, tint = UMBlue)
                    Spacer(Modifier.width(12.dp))
                    Text("Faculty documents received. Please submit all the documents to Visa Unit now.", fontSize = 13.sp, fontWeight = FontWeight.Bold, color = if (isDark) Color.White else UMBlue)
                }
            }
        }

        Spacer(modifier = Modifier.height(16.dp))
        Text(app.userId, style = MaterialTheme.typography.headlineLarge, fontWeight = FontWeight.Bold, color = if (isDark) Color(0xFF60A5FA) else UMBlue)
        Text("Matric Number", fontSize = 12.sp, color = Color.Gray)

        Spacer(modifier = Modifier.height(32.dp))

        Card(
            modifier = Modifier.fillMaxWidth(),
            colors = CardDefaults.cardColors(containerColor = if (isDark) Color(0xFF1E293B).copy(alpha=0.5f) else Color(0xFFF1F5F9)),
            shape = RoundedCornerShape(24.dp)
        ) {
            Column(modifier = Modifier.padding(20.dp)) {
                Text("CURRENT STATUS", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = Color.Gray, letterSpacing = 1.sp)
                Spacer(modifier = Modifier.height(16.dp))
                Row(verticalAlignment = Alignment.CenterVertically) {
                    val statusColor = when(app.status) {
                        ApplicationStatus.APPROVED -> GreenSuccess
                        ApplicationStatus.REJECTED -> RedWarning
                        else -> if (isDark) Color(0xFF60A5FA) else UMBlue
                    }
                    Surface(modifier = Modifier.size(12.dp), shape = CircleShape, color = statusColor) {}
                    Spacer(modifier = Modifier.width(12.dp))
                    Text(app.status.name.replace("_", " "), fontWeight = FontWeight.Black, fontSize = 20.sp, color = if (isDark) Color.White else Color.Black)
                }
                if (app.status == ApplicationStatus.REJECTED && app.rejectionRemarks != null) {
                    Spacer(modifier = Modifier.height(12.dp))
                    Surface(color = Color.Red.copy(alpha=0.1f), shape = RoundedCornerShape(8.dp)) {
                        Text("Remark: ${app.rejectionRemarks}", color = RedWarning, fontSize = 12.sp, modifier = Modifier.padding(12.dp))
                    }
                }
            }
        }

        Spacer(modifier = Modifier.height(24.dp))
        
        Card(modifier = Modifier.fillMaxWidth(), colors = CardDefaults.cardColors(containerColor = if (isDark) Color(0xFF1E293B).copy(alpha=0.4f) else Color(0xFFF1F5F9)), shape = RoundedCornerShape(24.dp)) {
            Column(modifier = Modifier.padding(24.dp)) {
                Text("Action Checklist", fontWeight = FontWeight.ExtraBold, fontSize = 16.sp, color = if (isDark) Color.White else Color.Black)
                Spacer(modifier = Modifier.height(16.dp))
                ChecklistItem("Upload Passport (PDF)", app.passportUrl != null, isDark)
                ChecklistItem("Upload Photo (Image)", app.photoUrl != null, isDark)
                ChecklistItem("Faculty Support (3 Docs)", isFacultyReady, isDark)
                ChecklistItem("Payment (RM 580)", app.paymentStatus == PaymentStatus.PAID, isDark)
            }
        }

        Spacer(modifier = Modifier.height(32.dp))
        
        if (app.status != ApplicationStatus.SUBMITTED && app.status != ApplicationStatus.APPROVED) {
            Button(
                onClick = { 
                    scope.launch { 
                        val uid = FirebaseRepository.getCurrentUserUid() ?: return@launch
                        FirebaseRepository.updateApplication(uid) { it.copy(status = ApplicationStatus.SUBMITTED) }
                        Toast.makeText(context, "Application Locked & Submitted", Toast.LENGTH_SHORT).show()
                        onRefresh() 
                    } 
                },
                enabled = isReadyForSubmission,
                modifier = Modifier.fillMaxWidth().height(60.dp),
                colors = ButtonDefaults.buttonColors(
                    containerColor = if (isReadyForSubmission) Color(0xFFF97316) else Color.Gray // Orange for visibility
                ),
                shape = RoundedCornerShape(12.dp),
                elevation = ButtonDefaults.buttonElevation(defaultElevation = if (isReadyForSubmission) 4.dp else 0.dp)
            ) {
                Text(
                    text = if (isReadyForSubmission) "SUBMIT TO VISA UNIT" else "Complete All Steps to Submit", 
                    fontWeight = FontWeight.Bold,
                    fontSize = 16.sp
                )
            }
        } else if (app.status == ApplicationStatus.SUBMITTED) {
            Card(
                modifier = Modifier.fillMaxWidth().height(60.dp),
                colors = CardDefaults.cardColors(containerColor = if (isDark) Color(0xFF1E293B) else Color(0xFFF1F5F9))
            ) {
                Row(Modifier.fillMaxSize(), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.Center) {
                    Icon(Icons.Default.Lock, null, tint = Color.Gray)
                    Spacer(Modifier.width(8.dp))
                    Text("Application Submitted to Visa Unit", fontWeight = FontWeight.Bold, color = Color.Gray)
                }
            }
        }
        
        if (app.status == ApplicationStatus.REJECTED) {
            Spacer(Modifier.height(12.dp))
            OutlinedButton(
                onClick = {
                    scope.launch {
                        val uid = FirebaseRepository.getCurrentUserUid() ?: return@launch
                        FirebaseRepository.updateApplication(uid) { it.copy(status = ApplicationStatus.NEW) }
                        onRefresh()
                    }
                },
                modifier = Modifier.fillMaxWidth().height(56.dp),
                shape = RoundedCornerShape(16.dp)
            ) {
                Text("Correction: Resubmit Application", fontWeight = FontWeight.Bold)
            }
        }
        
        Spacer(modifier = Modifier.height(40.dp))
    }
}

@Composable
fun DocumentsView(app: StudentApplication, isDark: Boolean, onRefresh: () -> Unit) {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    var isUploading by remember { mutableStateOf<String?>(null) }
    
    val isLocked = app.status == ApplicationStatus.SUBMITTED || app.status == ApplicationStatus.APPROVED

    val passportLauncher = rememberLauncherForActivityResult(ActivityResultContracts.GetContent()) { uri: Uri? -> 
        uri?.let { 
            scope.launch { 
                isUploading = "Passport"
                try { 
                    val bytes = context.contentResolver.openInputStream(it)?.readBytes()
                    if (bytes != null) { 
                        val url = FirebaseRepository.uploadStudentFile("passport", bytes)
                        val uid = FirebaseRepository.getCurrentUserUid()!!
                        FirebaseRepository.updateApplication(uid) { it.copy(passportUrl = url) }
                        onRefresh() 
                    } 
                } catch (e: Exception) { } finally { isUploading = null } 
            } 
        } 
    }
    
    val photoLauncher = rememberLauncherForActivityResult(ActivityResultContracts.GetContent()) { uri: Uri? -> 
        uri?.let { 
            scope.launch { 
                isUploading = "Photo"
                try { 
                    val bytes = context.contentResolver.openInputStream(it)?.readBytes()
                    if (bytes != null) { 
                        val url = FirebaseRepository.uploadStudentFile("photo", bytes)
                        val uid = FirebaseRepository.getCurrentUserUid()!!
                        FirebaseRepository.updateApplication(uid) { it.copy(photoUrl = url) }
                        onRefresh() 
                    } 
                } catch (e: Exception) { } finally { isUploading = null } 
            } 
        } 
    }

    Column(modifier = Modifier.fillMaxSize().padding(16.dp).verticalScroll(rememberScrollState())) {
        Text("Required Documents", fontSize = 24.sp, fontWeight = FontWeight.Bold, color = if (isDark) Color.White else Color.Black)
        Spacer(modifier = Modifier.height(32.dp))
        
        UploadDashedBox(
            title = "Passport (PDF/Doc)", 
            isUploaded = app.passportUrl != null, 
            isUploading = isUploading == "Passport", 
            icon = Icons.Default.Description, 
            onClick = { if (!isLocked) passportLauncher.launch("*/*") }, 
            isDark = isDark,
            isLocked = isLocked,
            previewUri = null 
        )
        Spacer(modifier = Modifier.height(24.dp))
        
        UploadDashedBox(
            title = "Personal Photo", 
            isUploaded = app.photoUrl != null, 
            isUploading = isUploading == "Photo", 
            icon = Icons.Default.PhotoCamera, 
            onClick = { if (!isLocked) photoLauncher.launch("image/*") }, 
            isDark = isDark,
            isLocked = isLocked,
            previewUri = app.photoUrl?.let { Uri.parse(it) } 
        )
        
        Spacer(modifier = Modifier.height(40.dp))
        
        Card(modifier = Modifier.fillMaxWidth(), colors = CardDefaults.cardColors(containerColor = if (isDark) Color(0xFF1E293B) else Color(0xFFF1F5F9)), shape = RoundedCornerShape(16.dp)) {
            Column(modifier = Modifier.padding(24.dp)) {
                Text("Faculty Support Docs", fontWeight = FontWeight.Bold, fontSize = 16.sp, color = if (isDark) Color.White else Color.Black)
                Spacer(modifier = Modifier.height(16.dp))
                
                when {
                    app.facultyApproved -> {
                        ChecklistItem("Confirmation Letter", true, isDark)
                        ChecklistItem("Latest Transcript", true, isDark)
                        ChecklistItem("Attendance Report", true, isDark)
                    }
                    app.status == ApplicationStatus.WAITING_FACULTY -> {
                        Surface(color = UMBlue.copy(alpha=0.1f), shape = RoundedCornerShape(12.dp)) {
                            Row(modifier = Modifier.padding(16.dp), verticalAlignment = Alignment.CenterVertically) {
                                CircularProgressIndicator(modifier = Modifier.size(16.dp), strokeWidth = 2.dp)
                                Spacer(Modifier.width(12.dp))
                                Text("Awaiting Faculty Action...", fontSize = 13.sp, color = UMBlue)
                            }
                        }
                    }
                    else -> {
                        Button(
                            onClick = { 
                                scope.launch { 
                                    val uid = FirebaseRepository.getCurrentUserUid()!!
                                    FirebaseRepository.updateApplication(uid) { it.copy(status = ApplicationStatus.WAITING_FACULTY) }
                                    onRefresh() 
                                } 
                            }, 
                            modifier = Modifier.fillMaxWidth().height(50.dp),
                            enabled = !isLocked,
                            colors = ButtonDefaults.buttonColors(containerColor = UMBlue)
                        ) {
                            Text("Send Request to Faculty")
                        }
                    }
                }
            }
        }
        Spacer(modifier = Modifier.height(40.dp))
    }
}

@Composable
fun PaymentView(app: StudentApplication, isDark: Boolean, onRefresh: () -> Unit) {
    val scope = rememberCoroutineScope()
    var isProcessing by remember { mutableStateOf(false) }

    Column(modifier = Modifier.fillMaxSize().padding(24.dp)) {
        Text("Processing Fees", fontSize = 24.sp, fontWeight = FontWeight.Bold, color = if (isDark) Color.White else Color.Black)
        Spacer(modifier = Modifier.height(24.dp))
        
        Card(modifier = Modifier.fillMaxWidth(), colors = CardDefaults.cardColors(containerColor = if (isDark) Color(0xFF0F172A) else Color.White)) {
            Column(modifier = Modifier.padding(24.dp)) {
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                    Text("Base Visa Fee", color = Color.Gray)
                    Text("RM 500.00", color = if (isDark) Color.White else Color.Black)
                }
                Spacer(Modifier.height(8.dp))
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                    Text("Service Charge", color = Color.Gray)
                    Text("RM 80.00", color = if (isDark) Color.White else Color.Black)
                }
                HorizontalDivider(Modifier.padding(vertical = 16.dp), color = Color.Gray.copy(alpha=0.2f))
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                    Text("Total Charge", fontWeight = FontWeight.Bold, fontSize = 20.sp)
                    Text("RM 580.00", fontWeight = FontWeight.ExtraBold, fontSize = 20.sp, color = UMBlue)
                }
            }
        }
        
        Spacer(modifier = Modifier.height(32.dp))
        
        if (app.paymentStatus == PaymentStatus.PAID) {
            Surface(color = GreenSuccess.copy(alpha=0.1f), shape = RoundedCornerShape(16.dp)) {
                Column(modifier = Modifier.padding(20.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                    Icon(Icons.Default.Verified, contentDescription = null, tint = GreenSuccess, modifier = Modifier.size(48.dp))
                    Spacer(Modifier.height(12.dp))
                    Text("Payment Completed", fontWeight = FontWeight.Bold, color = GreenSuccess)
                    Text("Receipt ID: ${app.receiptId ?: "N/A"}", fontSize = 11.sp, color = Color.Gray)
                }
            }
        } else {
            Button(
                onClick = { 
                    scope.launch { 
                        isProcessing = true
                        kotlinx.coroutines.delay(1500)
                        val uid = FirebaseRepository.getCurrentUserUid()!!
                        FirebaseRepository.updateApplication(uid) { it.copy(paymentStatus = PaymentStatus.PAID, receiptId = "REC-" + System.currentTimeMillis().toString().takeLast(6)) }
                        isProcessing = false
                        onRefresh() 
                    } 
                },
                modifier = Modifier.fillMaxWidth().height(60.dp),
                shape = RoundedCornerShape(16.dp),
                enabled = !isProcessing
            ) {
                if (isProcessing) CircularProgressIndicator(color = Color.White, modifier = Modifier.size(24.dp)) else Text("Pay RM 580.00", fontWeight = FontWeight.Bold)
            }
        }
    }
}

@Composable
fun UploadDashedBox(title: String, isUploaded: Boolean, isUploading: Boolean, icon: ImageVector, onClick: () -> Unit, isDark: Boolean, isLocked: Boolean, previewUri: Uri? = null) {
    Box(
        modifier = Modifier
            .fillMaxWidth()
            .height(140.dp)
            .clip(RoundedCornerShape(16.dp))
            .clickable(enabled = !isLocked && !isUploading) { onClick() }
            .background(if (isUploaded) GreenSuccess.copy(alpha = 0.05f) else Color.Transparent),
        contentAlignment = Alignment.Center
    ) {
        val borderColor = if (isLocked) Color.Gray.copy(alpha=0.3f) else (if (isUploaded) GreenSuccess else Color.Gray)
        Canvas(modifier = Modifier.fillMaxSize()) { 
            drawRoundRect(
                color = borderColor, 
                style = Stroke(width = 2.dp.toPx(), pathEffect = PathEffect.dashPathEffect(floatArrayOf(15f, 15f), 0f)), 
                cornerRadius = androidx.compose.ui.geometry.CornerRadius(16.dp.toPx())
            ) 
        }
        
        if (isUploading) { 
            CircularProgressIndicator(color = UMBlue, modifier = Modifier.size(28.dp)) 
        } else if (isUploaded && previewUri != null) {
            AsyncImage(
                model = previewUri,
                contentDescription = "Preview",
                modifier = Modifier.fillMaxSize().clip(RoundedCornerShape(16.dp)),
                contentScale = ContentScale.Crop
            )
            Box(Modifier.fillMaxSize().background(Color.Black.copy(alpha=0.3f)), contentAlignment = Alignment.BottomCenter) {
                Text("Uploaded Image", color = Color.White, fontSize = 10.sp, fontWeight = FontWeight.Bold, modifier = Modifier.padding(8.dp))
            }
        } else { 
            Column(horizontalAlignment = Alignment.CenterHorizontally, modifier = Modifier.padding(16.dp)) { 
                Icon(if (isUploaded) Icons.Default.CheckCircle else (if (isLocked) Icons.Default.Lock else icon), null, modifier = Modifier.size(36.dp), tint = borderColor) 
                Spacer(Modifier.height(8.dp))
                Text(
                    text = if (isUploaded) "Document Uploaded" else (if (isLocked) "Section Locked" else "Tap to Upload $title"), 
                    color = borderColor, 
                    fontWeight = FontWeight.Bold, 
                    fontSize = 13.sp,
                    textAlign = TextAlign.Center
                ) 
            } 
        }
    }
}
