package com.example.umvisamate.ui.screens

import android.widget.Toast
import androidx.compose.animation.*
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.Logout
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Dialog
import com.example.umvisamate.data.FirebaseRepository
import com.example.umvisamate.model.ApplicationStatus
import com.example.umvisamate.model.PaymentStatus
import com.example.umvisamate.model.StudentApplication
import com.example.umvisamate.ui.theme.GreenSuccess
import com.example.umvisamate.ui.theme.RedWarning
import com.example.umvisamate.ui.theme.UMBlue
import kotlinx.coroutines.launch

enum class OfficerTab { PENDING, APPROVED, REJECTED }

@OptIn(ExperimentalMaterial3Api::class, ExperimentalAnimationApi::class)
@Composable
fun OfficerDashboard(
    isDark: Boolean,
    onLogout: () -> Unit,
    toggleTheme: () -> Unit
) {
    var rawApplications by remember { mutableStateOf<List<StudentApplication>>(emptyList()) }
    var searchQuery by remember { mutableStateOf("") }
    var activeTab by remember { mutableStateOf(OfficerTab.PENDING) }
    var isLoading by remember { mutableStateOf(true) }
    
    val scope = rememberCoroutineScope()
    val bgColor = if (isDark) Color(0xFF020617) else Color(0xFFF1F5F9)
    
    fun loadData() {
        scope.launch {
            isLoading = true
            rawApplications = FirebaseRepository.getAllApplications()
            isLoading = false
        }
    }

    LaunchedEffect(Unit) { loadData() }

    val filteredApps = rawApplications.filter { app ->
        val matchesSearch = app.name.contains(searchQuery, true) || app.userId.contains(searchQuery, true)
        val matchesTab = when (activeTab) {
            OfficerTab.PENDING -> app.status == ApplicationStatus.SUBMITTED
            OfficerTab.APPROVED -> app.status == ApplicationStatus.APPROVED
            OfficerTab.REJECTED -> app.status == ApplicationStatus.REJECTED
        }
        matchesSearch && matchesTab
    }

    Scaffold(
        topBar = {
            TopAppBar(
                title = { Text("Officer Portal", fontWeight = FontWeight.Bold) },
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
            OutlinedTextField(
                value = searchQuery,
                onValueChange = { searchQuery = it },
                modifier = Modifier.fillMaxWidth().padding(16.dp),
                placeholder = { Text("Search by Name or Matric ID") },
                leadingIcon = { Icon(Icons.Default.Search, null) },
                shape = RoundedCornerShape(12.dp),
                colors = OutlinedTextFieldDefaults.colors(
                    focusedContainerColor = if (isDark) Color(0xFF0F172A) else Color.White,
                    unfocusedContainerColor = if (isDark) Color(0xFF0F172A) else Color.White,
                    focusedBorderColor = Color.Transparent,
                    unfocusedBorderColor = Color.Transparent
                ),
                singleLine = true
            )

            TabRow(
                selectedTabIndex = activeTab.ordinal,
                containerColor = Color.Transparent,
                contentColor = UMBlue,
                divider = {}
            ) {
                OfficerTab.values().forEach { tab ->
                    Tab(
                        selected = activeTab == tab,
                        onClick = { activeTab = tab },
                        text = { Text(tab.name.lowercase().replaceFirstChar { it.uppercase() }) }
                    )
                }
            }
            
            if (isLoading) {
                Box(Modifier.fillMaxSize(), contentAlignment = Alignment.Center) { CircularProgressIndicator(color = UMBlue) }
            } else {
                LazyColumn(contentPadding = PaddingValues(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                    if (filteredApps.isEmpty()) {
                        item { Box(Modifier.fillParentMaxHeight(0.6f).fillMaxWidth(), contentAlignment = Alignment.Center) { Text("No matching records.", color = Color.Gray) } }
                    }
                    items(filteredApps) { app ->
                        OfficerAppCard(app, isDark, onRefresh = { loadData() })
                    }
                }
            }
        }
    }
}

@Composable
fun OfficerAppCard(app: StudentApplication, isDark: Boolean, onRefresh: () -> Unit) {
    var showApproveConfirm by remember { mutableStateOf(false) }
    var showRejectDialog by remember { mutableStateOf(false) }
    val scope = rememberCoroutineScope()

    Card(
        modifier = Modifier.fillMaxWidth(),
        shape = RoundedCornerShape(16.dp),
        colors = CardDefaults.cardColors(containerColor = if (isDark) Color(0xFF1E293B) else Color.White)
    ) {
        Column(modifier = Modifier.padding(16.dp)) {
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                Column {
                    Text(app.name, fontWeight = FontWeight.Bold, fontSize = 16.sp, color = if (isDark) Color.White else Color.Black)
                    Text("ID: ${app.userId}", fontSize = 12.sp, color = Color.Gray)
                }
                Column(horizontalAlignment = Alignment.End) {
                    Surface(
                        color = if (app.paymentStatus == PaymentStatus.PAID) GreenSuccess.copy(alpha = 0.1f) else RedWarning.copy(alpha = 0.1f),
                        shape = RoundedCornerShape(8.dp)
                    ) {
                        Text(
                            text = if (app.paymentStatus == PaymentStatus.PAID) "PAID" else "UNPAID",
                            modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp),
                            color = if (app.paymentStatus == PaymentStatus.PAID) GreenSuccess else RedWarning,
                            fontSize = 11.sp,
                            fontWeight = FontWeight.Bold
                        )
                    }
                    if (app.paymentStatus == PaymentStatus.PAID && app.receiptId != null) {
                        Text("ID: ${app.receiptId}", fontSize = 9.sp, color = Color.Gray, modifier = Modifier.padding(top = 4.dp))
                    }
                }
            }
            
            Spacer(modifier = Modifier.height(16.dp))
            
            Text("Evidence Checklist", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = Color.Gray)
            Spacer(modifier = Modifier.height(8.dp))
            
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    DocLink("Passport", app.passportUrl, isDark)
                    DocLink("Photo", app.photoUrl, isDark)
                }
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    DocLink("Transcript", app.facultyTranscriptUrl, isDark)
                    DocLink("Attendance", app.facultyAttendanceUrl, isDark)
                }
                DocLink("Confirmation Letter", app.facultyConfirmationUrl, isDark)
            }
            
            if (app.status == ApplicationStatus.SUBMITTED) {
                Spacer(modifier = Modifier.height(20.dp))
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    Button(
                        onClick = { showApproveConfirm = true }, 
                        modifier = Modifier.weight(1f), 
                        colors = ButtonDefaults.buttonColors(containerColor = GreenSuccess)
                    ) { Text("Approve") }
                    
                    OutlinedButton(
                        onClick = { showRejectDialog = true }, 
                        modifier = Modifier.weight(1f), 
                        colors = ButtonDefaults.outlinedButtonColors(contentColor = RedWarning)
                    ) { Text("Reject") }
                }
            }
        }
    }
    
    if (showApproveConfirm) {
        AlertDialog(
            onDismissRequest = { showApproveConfirm = false },
            title = { Text("Confirm Approval") },
            text = { Text("Are you sure you want to approve this application? This will complete the workflow for student ${app.userId}.") },
            confirmButton = {
                TextButton(onClick = { 
                    scope.launch { 
                        FirebaseRepository.updateApplication(app.uid) { it.copy(status = ApplicationStatus.APPROVED) }
                        onRefresh()
                        showApproveConfirm = false
                    }
                }) { Text("Confirm Approve", color = GreenSuccess) }
            },
            dismissButton = { TextButton(onClick = { showApproveConfirm = false }) { Text("Cancel") } }
        )
    }

    if (showRejectDialog) {
        RejectDialog(isDark, onDismiss = { showRejectDialog = false }, onConfirm = { remark -> 
            scope.launch { 
                FirebaseRepository.updateApplication(app.uid) { it.copy(status = ApplicationStatus.REJECTED, rejectionRemarks = remark) }
                onRefresh()
                showRejectDialog = false 
            } 
        })
    }
}

@Composable
fun DocLink(label: String, url: String?, isDark: Boolean) {
    val context = LocalContext.current
    val isAvailable = url != null
    
    Surface(
        color = if (isDark) Color(0xFF334155) else Color(0xFFF1F5F9), 
        shape = RoundedCornerShape(8.dp),
        modifier = Modifier
            .alpha(if (isAvailable) 1f else 0.5f)
            .clickable(enabled = isAvailable) {
                try {
                    val intent = android.content.Intent(android.content.Intent.ACTION_VIEW, android.net.Uri.parse(url))
                    context.startActivity(intent)
                } catch (e: Exception) {
                    Toast.makeText(context, "Cannot open document", Toast.LENGTH_SHORT).show()
                }
            }
    ) {
        Row(Modifier.padding(horizontal = 10.dp, vertical = 6.dp), verticalAlignment = Alignment.CenterVertically) {
            Icon(Icons.Default.OpenInNew, null, modifier = Modifier.size(12.dp), tint = UMBlue)
            Spacer(Modifier.width(6.dp))
            Text(label, fontSize = 10.sp, color = if (isDark) Color.White else Color.Black)
        }
    }
}

@Composable
fun RejectDialog(isDark: Boolean, onDismiss: () -> Unit, onConfirm: (String) -> Unit) {
    var remark by remember { mutableStateOf("") }
    Dialog(onDismissRequest = onDismiss) {
        Card(shape = RoundedCornerShape(24.dp), colors = CardDefaults.cardColors(containerColor = if (isDark) Color(0xFF1E293B) else Color.White)) {
            Column(modifier = Modifier.padding(24.dp)) {
                Text("Rejection Remark", fontWeight = FontWeight.Bold, color = if (isDark) Color.White else Color.Black)
                Spacer(Modifier.height(8.dp))
                Text("Briefly explain why this application is moving to correction.", fontSize = 12.sp, color = Color.Gray)
                Spacer(Modifier.height(16.dp))
                OutlinedTextField(
                    value = remark, 
                    onValueChange = { remark = it }, 
                    label = { Text("Remark Required") }, 
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(12.dp)
                )
                Spacer(Modifier.height(24.dp))
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.End) {
                    TextButton(onClick = onDismiss) { Text("Cancel") }
                    Button(
                        onClick = { onConfirm(remark) }, 
                        colors = ButtonDefaults.buttonColors(containerColor = RedWarning),
                        enabled = remark.isNotBlank()
                    ) { Text("Finalize Reject") }
                }
            }
        }
    }
}
