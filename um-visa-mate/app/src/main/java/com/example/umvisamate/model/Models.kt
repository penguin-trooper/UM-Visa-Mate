package com.example.umvisamate.model

enum class ApplicationStatus {
    NEW,
    WAITING_FACULTY,
    DOCUMENTS_PENDING, // Means Faculty has uploaded/approved
    SUBMITTED,
    APPROVED,
    REJECTED
}

enum class DocStatus {
    REQUIRED,
    VERIFIED,
    PENDING,
    UPLOADED,
    REJECTED
}

enum class UserRole {
    STUDENT,
    FACULTY,
    OFFICER
}

data class DocumentItem(
    val id: String = "",
    val title: String = "",
    val status: DocStatus = DocStatus.REQUIRED,
    val isFaculty: Boolean = false,
    val date: String? = null
)

data class StudentApplication(
    val uid: String = "", // Firestore Document ID
    val userId: String = "", // Matric No (e.g., 23106743)
    val name: String = "",
    val email: String = "",
    val status: ApplicationStatus = ApplicationStatus.NEW,

    // Documents
    val passportUrl: String? = null,
    val photoUrl: String? = null,

    // Faculty Documents (Split)
    val facultyConfirmationUrl: String? = null,
    val facultyTranscriptUrl: String? = null,
    val facultyAttendanceUrl: String? = null,

    // Checks
    val facultyApproved: Boolean = false,
    val paymentStatus: PaymentStatus = PaymentStatus.PENDING,

    // New Fields for Requirements
    val visaExpiryDate: String = "", // ISO Date String
    val receiptId: String? = null,
    val receiptDate: String? = null,

    // Remarks
    val rejectionRemarks: String? = null
)

enum class PaymentStatus {
    PENDING,
    PAID
}
