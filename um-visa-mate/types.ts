export enum ApplicationStatus {
  NEW = "NEW",
  WAITING_FACULTY = "WAITING_FACULTY",
  DOCUMENTS_PENDING = "DOCUMENTS_PENDING", // Means Faculty has uploaded/approved
  SUBMITTED = "SUBMITTED",
  APPROVED = "APPROVED",
  REJECTED = "REJECTED"
}

export type DocStatus = 'REQUIRED' | 'VERIFIED' | 'PENDING' | 'UPLOADED' | 'REJECTED';

export type UserRole = 'STUDENT' | 'FACULTY' | 'OFFICER' | null;

export interface DocumentItem {
  id: string;
  title: string;
  status: DocStatus;
  isFaculty?: boolean;
  date?: string;
}

export interface StudentApplication {
  userId: string; // Matric No (e.g., 23106743)
  name: string;
  email: string;
  status: ApplicationStatus;
  
  // Documents
  passportUrl: string | null;
  photoUrl: string | null;
  
  // Faculty Documents (Split)
  facultyConfirmationUrl: string | null;
  facultyTranscriptUrl: string | null;
  facultyAttendanceUrl: string | null;
  
  // Checks
  facultyApproved: boolean;
  paymentStatus: 'PENDING' | 'PAID';
  
  // New Fields for Requirements
  visaExpiryDate: string; // ISO Date String
  receiptId: string | null;
  receiptDate: string | null;

  // Remarks
  rejectionRemarks?: string | null;
}

export type Tab = 'HOME' | 'DOCUMENTS' | 'PAYMENT' | 'CONTACT';