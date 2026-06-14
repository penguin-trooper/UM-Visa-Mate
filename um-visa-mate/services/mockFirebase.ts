import { ApplicationStatus, StudentApplication, UserRole } from '../types';
import { auth, db, storage } from './firebaseConfig';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  signOut as firebaseSignOut,
  User
} from "firebase/auth";
import { 
  doc, 
  getDoc, 
  setDoc, 
  updateDoc, 
  collection, 
  getDocs
} from "firebase/firestore";
import { 
  ref, 
  uploadBytes, 
  getDownloadURL 
} from "firebase/storage";

// Helper to handle post-login/registration logic
const handleUserAuth = async (user: User, email: string): Promise<UserRole> => {
  const emailLower = email.toLowerCase();

  // 1. Determine Role
  let role: UserRole = 'STUDENT';
  if (emailLower.includes('faculty')) role = 'FACULTY';
  else if (emailLower.includes('officer')) role = 'OFFICER';
  else if (emailLower.endsWith('@siswa.um.edu.my')) role = 'STUDENT';
  else {
      // Fallback for demo or other domains
      role = 'STUDENT';
  }

  // 2. If Student, Initialize Record in Firestore
  if (role === 'STUDENT') {
    // Extract Matric No from email (e.g. 23106743 from 23106743@siswa.um.edu.my)
    const matricNo = emailLower.split('@')[0]; 
    
    const appRef = doc(db, "applications", user.uid);
    const appSnap = await getDoc(appRef);

    if (!appSnap.exists()) {
      // Create a date 2 months from now to trigger the "3 months" alert
      const expiryDate = new Date();
      expiryDate.setMonth(expiryDate.getMonth() + 2);

      const newApp: StudentApplication = {
          userId: matricNo, // Display ID
          name: matricNo,   // Display Name is Matric No
          email: email,
          status: ApplicationStatus.NEW,
          facultyApproved: false,
          passportUrl: null,
          photoUrl: null,
          facultyConfirmationUrl: null,
          facultyTranscriptUrl: null,
          facultyAttendanceUrl: null,
          paymentStatus: 'PENDING',
          visaExpiryDate: expiryDate.toISOString(),
          receiptId: null,
          receiptDate: null
      };
      await setDoc(appRef, newApp);
    }
  }

  return role;
};

export const FirebaseRepo = {
  getCurrentUserId: (): string => {
    return auth.currentUser ? auth.currentUser.uid : "GUEST";
  },

  login: async (email: string, password: string): Promise<UserRole> => {
    try {
      // 1. Try to Login
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      return await handleUserAuth(userCredential.user, email);
    } catch (error: any) {
      // 2. If User Not Found or Invalid Credential, Try to Register (Auto-Provisioning for Demo)
      if (error.code === 'auth/user-not-found' || error.code === 'auth/invalid-credential' || error.code === 'auth/invalid-login-credentials') {
         try {
           const newUserCredential = await createUserWithEmailAndPassword(auth, email, password);
           return await handleUserAuth(newUserCredential.user, email);
         } catch (createError: any) {
           // If registration fails because email exists, then the original password was wrong
           if (createError.code === 'auth/email-already-in-use') {
             console.error("Login failed: Incorrect password");
             throw new Error("Incorrect password");
           }
           console.error("Auto-registration failed:", createError);
           throw error; // Throw original error
         }
      }
      
      console.error("Firebase Login Error:", error);
      throw error;
    }
  },

  getApplication: async (uid: string): Promise<StudentApplication | null> => {
    try {
      const docRef = doc(db, "applications", uid);
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        return docSnap.data() as StudentApplication;
      } else {
        return null;
      }
    } catch (error) {
      console.error("Error getting application:", error);
      return null;
    }
  },

  getAllApplications: async (): Promise<StudentApplication[]> => {
    try {
      const querySnapshot = await getDocs(collection(db, "applications"));
      const apps: StudentApplication[] = [];
      querySnapshot.forEach((doc) => {
        apps.push(doc.data() as StudentApplication);
      });
      return apps;
    } catch (error) {
      console.error("Error getting all applications:", error);
      return [];
    }
  },

  // Works for images and PDFs
  uploadFile: async (file: File, folder: string): Promise<string> => {
    try {
      if (!auth.currentUser) throw new Error("No user logged in");
      
      // Path: folder/userID/timestamp_filename
      const storageRef = ref(storage, `${folder}/${auth.currentUser.uid}/${Date.now()}_${file.name}`);
      const snapshot = await uploadBytes(storageRef, file);
      const downloadURL = await getDownloadURL(snapshot.ref);
      return downloadURL;
    } catch (error) {
      console.error("Error uploading file:", error);
      throw error;
    }
  },
  
  // Specific upload for Faculty uploading to a student's folder
  uploadFacultyDoc: async (studentUid: string, file: File, docType: 'confirmation' | 'transcript' | 'attendance'): Promise<string> => {
     try {
      // Path: faculty_docs/studentUID/type_filename
      const storageRef = ref(storage, `faculty_docs/${studentUid}/${docType}_${Date.now()}_${file.name}`);
      const snapshot = await uploadBytes(storageRef, file);
      const downloadURL = await getDownloadURL(snapshot.ref);
      return downloadURL;
    } catch (error) {
      console.error("Error uploading faculty doc:", error);
      throw error;
    }
  },

  updateApplication: async (uid: string, updates: Partial<StudentApplication>): Promise<void> => {
    try {
        // We query by Auth UID (which is the document ID). 
        
        // Direct update attempt
        const appRef = doc(db, "applications", uid);
        
        // If the uid passed is actually a Matric No (from the list view), we need to find the Doc ID first.
        if (!uid.includes(auth.currentUser?.uid || 'xyz')) {
           // It might be a matric number, let's try to query it
           const q = collection(db, "applications");
           const querySnapshot = await getDocs(q);
           let foundId = uid;
           querySnapshot.forEach((doc) => {
               if (doc.data().userId === uid) {
                   foundId = doc.id;
               }
           });
           await updateDoc(doc(db, "applications", foundId), updates);
           return;
        }

        await updateDoc(appRef, updates);
    } catch (error) {
      console.error("Error updating application:", error);
      throw error;
    }
  },

  signOut: async (): Promise<void> => {
    try {
      await firebaseSignOut(auth);
    } catch (error) {
      console.error("Error signing out:", error);
    }
  }
};
