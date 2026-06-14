package com.example.umvisamate.data

import android.util.Log
import com.example.umvisamate.model.*
import com.google.firebase.auth.FirebaseAuth
import com.google.firebase.firestore.FirebaseFirestore
import com.google.firebase.storage.FirebaseStorage
import kotlinx.coroutines.tasks.await
import java.util.*
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import java.util.concurrent.ConcurrentHashMap

object FirebaseRepository {
    private var demoUserEmail: String? = null

    private val auth: FirebaseAuth get() = FirebaseAuth.getInstance()
    private val db: FirebaseFirestore get() = FirebaseFirestore.getInstance()
    private val storage: FirebaseStorage get() = FirebaseStorage.getInstance()

    private const val APPS_COLLECTION = "applications"
    private val demoAppsCache = ConcurrentHashMap<String, StudentApplication>() 

    suspend fun login(email: String, password: String): UserRole = withContext(Dispatchers.IO) {
        val trimmedEmail = email.trim().lowercase()
        val trimmedPassword = password.trim()
        val matricId = trimmedEmail.substringBefore("@").uppercase()
        
        Log.d("FirebaseRepo", "Attempting login for: $trimmedEmail")
        
        try { auth.signOut() } catch(e: Exception) {}
        demoUserEmail = trimmedEmail
        
        val role = when {
            trimmedEmail.contains("faculty") -> UserRole.FACULTY
            trimmedEmail.contains("officer") -> UserRole.OFFICER
            trimmedEmail.endsWith(".um.edu.my") -> UserRole.STUDENT
            else -> UserRole.STUDENT
        }

        try {
            auth.signInWithEmailAndPassword(trimmedEmail, trimmedPassword).await()
            Log.d("FirebaseRepo", "Firebase Auth Success")
        } catch (authError: Exception) {
            Log.w("FirebaseRepo", "Firebase Auth failed: ${authError.message}")
            if (trimmedPassword == "123456") {
                Log.d("FirebaseRepo", "Proceeding with Demo Bypass")
            } else {
                throw authError
            }
        }
        
        val uid = auth.currentUser?.uid ?: "demo_uid_${matricId.lowercase()}"
        
        if (role == UserRole.STUDENT) {
            // Only set initial if not present, to prevent overwriting existing progress
            if (!demoAppsCache.containsKey(uid)) {
                val initial = StudentApplication(
                    uid = uid,
                    userId = matricId,
                    name = matricId,
                    email = trimmedEmail,
                    status = ApplicationStatus.NEW
                )
                demoAppsCache[uid] = initial
            }
        }

        try {
            val docRef = db.collection(APPS_COLLECTION).document(uid)
            val snapshot = docRef.get().await()
            
            if (!snapshot.exists() && role == UserRole.STUDENT) {
                val calendar = Calendar.getInstance()
                calendar.add(Calendar.MONTH, 3)
                val expiryDate = "${calendar.get(Calendar.YEAR)}-${calendar.get(Calendar.MONTH) + 1}-${calendar.get(Calendar.DAY_OF_MONTH)}"
                
                val current = demoAppsCache[uid] ?: StudentApplication(uid = uid, userId = matricId, name = matricId, email = trimmedEmail)
                val newApp = current.copy(visaExpiryDate = expiryDate)
                
                docRef.set(newApp).await()
                demoAppsCache[uid] = newApp
            } else if (snapshot.exists()) {
                snapshot.toObject(StudentApplication::class.java)?.let {
                    val synced = it.copy(uid = uid)
                    demoAppsCache[uid] = synced
                }
            }
        } catch (e: Exception) {
            Log.e("FirebaseRepo", "Sync failure: ${e.message}")
        }

        return@withContext role
    }

    suspend fun signOut() = withContext(Dispatchers.IO) {
        auth.signOut()
        demoUserEmail = null
    }

    suspend fun getCurrentUserUid(): String? = withContext(Dispatchers.IO) {
        val authUid = auth.currentUser?.uid
        if (authUid != null) return@withContext authUid
        
        val email = demoUserEmail ?: return@withContext null
        return@withContext "demo_uid_${email.substringBefore("@").lowercase()}"
    }

    suspend fun getStudentApplication(id: String): StudentApplication? = withContext(Dispatchers.IO) {
        if (demoAppsCache.containsKey(id)) return@withContext demoAppsCache[id]

        return@withContext try {
            val snapshot = db.collection(APPS_COLLECTION).document(id).get().await()
            val app = snapshot.toObject(StudentApplication::class.java)?.copy(uid = id)
            if (app != null) {
                demoAppsCache[id] = app
                app
            } else null
        } catch (e: Exception) {
            Log.e("FirebaseRepo", "Get app failed: ${e.message}")
            null
        }
    }

    suspend fun getAllApplications(): List<StudentApplication> = withContext(Dispatchers.IO) {
        val appsResult = try {
            val snapshot = db.collection(APPS_COLLECTION).get().await()
            snapshot.documents.mapNotNull { doc ->
                doc.toObject(StudentApplication::class.java)?.copy(uid = doc.id)
            }.toMutableList()
        } catch (e: Exception) {
            Log.e("FirebaseRepo", "Firestore list fetch failed: ${e.message}")
            mutableListOf<StudentApplication>()
        }
        
        demoAppsCache.values.forEach { cachedApp ->
            val index = appsResult.indexOfFirst { it.uid == cachedApp.uid }
            if (index != -1) {
                appsResult[index] = cachedApp
            } else {
                appsResult.add(cachedApp)
            }
        }

        appsResult
    }

    suspend fun updateApplication(docId: String, update: (StudentApplication) -> StudentApplication) = withContext(Dispatchers.IO) {
        try {
            val current = getStudentApplication(docId) ?: return@withContext
            val updated = update(current).copy(uid = docId)
            demoAppsCache[docId] = updated
            db.collection(APPS_COLLECTION).document(docId).set(updated).await()
        } catch (e: Exception) {
            Log.e("FirebaseRepo", "Update failure: ${e.message}")
        }
    }
    
    suspend fun getMyApplication(): StudentApplication? = getStudentApplication(getCurrentUserUid() ?: "")

    suspend fun uploadStudentFile(category: String, data: ByteArray): String = withContext(Dispatchers.IO) {
        val uid = getCurrentUserUid() ?: "anonymous"
        val path = "$category/$uid/${System.currentTimeMillis()}_$category"
        val ref = storage.reference.child(path)
        ref.putBytes(data).await()
        return@withContext ref.downloadUrl.await().toString()
    }

    suspend fun uploadFacultyFile(studentUid: String, type: String, data: ByteArray): String = withContext(Dispatchers.IO) {
        val path = "faculty_docs/$studentUid/${type}_${System.currentTimeMillis()}"
        val ref = storage.reference.child(path)
        ref.putBytes(data).await()
        return@withContext ref.downloadUrl.await().toString()
    }
}
