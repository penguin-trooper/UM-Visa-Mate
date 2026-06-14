package com.example.umvisamate.data

import com.example.umvisamate.model.*
import com.example.umvisamate.data.FirebaseRepository
import kotlinx.coroutines.delay

object MockRepository {
    // This is now a wrapper around FirebaseRepository to avoid refactoring all screens at once
    // but actual logic is delegated to Firebase.
    
    suspend fun login(email: String, password: String) = FirebaseRepository.login(email, password)
    suspend fun signOut() = FirebaseRepository.signOut()
    
    suspend fun getStudentApplication(id: String) = FirebaseRepository.getStudentApplication(id)
    suspend fun getAllApplications() = FirebaseRepository.getAllApplications()
    
    suspend fun updateApplication(id: String, update: (StudentApplication) -> StudentApplication) = 
        FirebaseRepository.updateApplication(id, update)

    suspend fun uploadFile(fileName: String): String {
        // Since we don't have the bytes here easily without changing all UI signatures, 
        // we'll simulate the URL for now or you can pass empty bytes.
        // In a real migration we'd update the UI to Pick file -> Upload(bytes).
        return "https://firebasestorage.googleapis.com/v0/b/um-visa-mate.appspot.com/o/uploads%2Fmock.pdf?alt=media"
    }
}
