import React, { useState, useEffect } from 'react';
import { ApplicationStatus, Tab } from '../types';
import { FirebaseRepo } from '../services/mockFirebase';
import BottomNav from './BottomNav';
import FacultyModal from './FacultyModal';
import FileUpload from './FileUpload';
import { 
  Clock, 
  FileText, 
  Phone, 
  CheckCircle2,
  AlertCircle,
  CreditCard,
  School,
  Plane,
  Lock,
  Info,
  Globe,
  Receipt,
  Building,
  Sun,
  Moon,
  XCircle,
  RefreshCcw
} from 'lucide-react';
import { auth } from '../services/firebaseConfig';

interface StudentDashboardProps {
  onLogout: () => void;
  isDarkMode: boolean;
  toggleTheme: () => void;
}

const StudentDashboard: React.FC<StudentDashboardProps> = ({ onLogout, isDarkMode, toggleTheme }) => {
  const [activeTab, setActiveTab] = useState<Tab>('HOME');
  const [status, setStatus] = useState<ApplicationStatus>(ApplicationStatus.NEW);
  const [isLoading, setIsLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [lang, setLang] = useState<'en' | 'ms'>('en'); // Multilingual State
  
  // Data State
  const [matricNo, setMatricNo] = useState("");
  const [passportUrl, setPassportUrl] = useState<string | null>(null);
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [facultyConfirmationUrl, setFacultyConfirmationUrl] = useState<string | null>(null);
  const [facultyTranscriptUrl, setFacultyTranscriptUrl] = useState<string | null>(null);
  const [facultyAttendanceUrl, setFacultyAttendanceUrl] = useState<string | null>(null);
  const [paymentStatus, setPaymentStatus] = useState<'PENDING' | 'PAID'>('PENDING');
  const [visaExpiryDate, setVisaExpiryDate] = useState<string>("");
  const [receipt, setReceipt] = useState<{id: string, date: string} | null>(null);
  const [rejectionRemark, setRejectionRemark] = useState<string | null>(null);

  // Load Data
  useEffect(() => {
    const load = async () => {
      const currentUser = auth.currentUser;
      if (currentUser) {
          const data = await FirebaseRepo.getApplication(currentUser.uid);
          if (data) {
            setStatus(data.status);
            setMatricNo(data.userId); 
            setPassportUrl(data.passportUrl);
            setPhotoUrl(data.photoUrl);
            setFacultyConfirmationUrl(data.facultyConfirmationUrl);
            setFacultyTranscriptUrl(data.facultyTranscriptUrl);
            setFacultyAttendanceUrl(data.facultyAttendanceUrl);
            setPaymentStatus(data.paymentStatus);
            setVisaExpiryDate(data.visaExpiryDate);
            if(data.receiptId && data.receiptDate) {
                setReceipt({ id: data.receiptId, date: data.receiptDate });
            }
            if (data.rejectionRemarks) {
                setRejectionRemark(data.rejectionRemarks);
            }
          }
      }
    };
    load();
  }, [activeTab, status]); // Added status dependency to reload on change

  // --- LOCALIZATION DICTIONARY ---
  const t = {
    en: {
        startApp: "Start Application",
        facultyReview: "Faculty Review",
        readySubmit: "Ready to Submit",
        submitted: "Submitted",
        visaApproved: "Visa Approved",
        visaRejected: "Application Rejected",
        unknown: "Status Unknown",
        uploadDocs: "Please upload documents",
        waitingFaculty: "Waiting for faculty letter",
        completePay: "Complete payment & submit",
        underReview: "Under Visa Unit review",
        rejectedDesc: "See remarks below",
        studentPortal: "Student Portal",
        matric: "Matric Number",
        currStatus: "Current Status",
        actionChecklist: "Action Checklist",
        upPassport: "Upload Passport",
        upPhoto: "Upload Photo",
        facSupport: "Faculty Support Letter",
        payFees: "Visa Fees Payment (RM 580)",
        submitVisa: "Submit to Visa Unit",
        resubmitVisa: "Resubmit Application",
        locked: "Locked (Complete All Steps)",
        reqDocs: "Required Documents",
        docNote: "Upload actual documents. These will be reviewed.",
        validPass: "Valid Passport (PDF/DOCX)",
        passPhoto: "Passport-size Photo",
        needFaculty: "You need to request your faculty to upload the support letter for you.",
        requestFac: "Request Faculty Letter",
        reqSent: "Request Sent. Waiting...",
        facUploaded: "Documents Uploaded by Faculty",
        fees: "Fees",
        baseFee: "Visa Renewal Base Fee",
        procFee: "Processing Fee",
        total: "Total Amount",
        payNow: "Pay RM 580.00 Now",
        payComplete: "Payment Complete",
        help: "Help & Support",
        hotline: "UM Visa Unit Hotline",
        contactForm: "Send us a message",
        sendMsg: "Send Message",
        subject: "Subject",
        message: "Message",
        msgSent: "Message Sent!",
        urgent: "URGENT: Visa Expiring Soon",
        renewBy: "Please renew by",
        facDocsList: "Confirmation Letter, Transcript & Attendance",
        remarks: "Rejection Remarks"
    },
    ms: {
        startApp: "Mula Permohonan",
        facultyReview: "Semakan Fakulti",
        readySubmit: "Sedia untuk Dihantar",
        submitted: "Telah Dihantar",
        visaApproved: "Visa Diluluskan",
        visaRejected: "Permohonan Ditolak",
        unknown: "Status Tidak Diketahui",
        uploadDocs: "Sila muat naik dokumen",
        waitingFaculty: "Menunggu surat fakulti",
        completePay: "Lengkapkan bayaran & hantar",
        underReview: "Sedang disemak Unit Visa",
        rejectedDesc: "Lihat nota di bawah",
        studentPortal: "Portal Pelajar",
        matric: "Nombor Matrik",
        currStatus: "Status Semasa",
        actionChecklist: "Senarai Semak Tindakan",
        upPassport: "Muat Naik Pasport",
        upPhoto: "Muat Naik Foto",
        facSupport: "Surat Sokongan Fakulti",
        payFees: "Bayaran Visa (RM 580)",
        submitVisa: "Hantar ke Unit Visa",
        resubmitVisa: "Hantar Semula Permohonan",
        locked: "Terkunci (Lengkapkan Langkah)",
        reqDocs: "Dokumen Diperlukan",
        docNote: "Muat naik dokumen sebenar untuk disemak.",
        validPass: "Pasport Sah (PDF/DOCX)",
        passPhoto: "Foto Ukuran Pasport",
        needFaculty: "Anda perlu memohon fakulti untuk memuat naik surat sokongan.",
        requestFac: "Mohon Surat Fakulti",
        reqSent: "Permohonan Dihantar. Menunggu...",
        facUploaded: "Dokumen Dimuat Naik oleh Fakulti",
        fees: "Yuran",
        baseFee: "Yuran Pembaharuan Visa",
        procFee: "Yuran Pemprosesan",
        total: "Jumlah Besar",
        payNow: "Bayar RM 580.00 Sekarang",
        payComplete: "Bayaran Selesai",
        help: "Bantuan & Sokongan",
        hotline: "Talian Unit Visa UM",
        contactForm: "Hantar mesej kepada kami",
        sendMsg: "Hantar Mesej",
        subject: "Tajuk",
        message: "Mesej",
        msgSent: "Mesej Dihantar!",
        urgent: "SEGERA: Visa Hampir Tamat",
        renewBy: "Sila perbaharui sebelum",
        facDocsList: "Surat Pengesahan, Transkrip & Kehadiran",
        remarks: "Catatan Penolakan"
    }
  };

  const str = t[lang];

  // --- LOGIC HELPERS ---
  const handleUpload = async (file: File, type: 'passport' | 'photo') => {
    setIsLoading(true);
    try {
      const url = await FirebaseRepo.uploadFile(file, type);
      const currentUser = auth.currentUser;
      if (currentUser) {
          const update = type === 'passport' ? { passportUrl: url } : { photoUrl: url };
          await FirebaseRepo.updateApplication(currentUser.uid, update);
          if (type === 'passport') setPassportUrl(url);
          else setPhotoUrl(url);
      }
    } catch (e) {
      alert("Upload failed. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleRequestFaculty = async () => {
    setIsLoading(true);
    try {
      const currentUser = auth.currentUser;
      if (currentUser) {
          await FirebaseRepo.updateApplication(currentUser.uid, { status: ApplicationStatus.WAITING_FACULTY });
          setStatus(ApplicationStatus.WAITING_FACULTY);
          setIsModalOpen(false);
      }
    } catch (e) {
      alert("Error sending request");
    } finally {
      setIsLoading(false);
    }
  };

  const handlePayment = async () => {
      setIsLoading(true);
      try {
          const currentUser = auth.currentUser;
          if (currentUser) {
              // Simulate payment gateway delay
              await new Promise(resolve => setTimeout(resolve, 1500));
              
              const newReceiptId = "RCP-" + Math.floor(Math.random() * 1000000);
              const newReceiptDate = new Date().toLocaleString();

              await FirebaseRepo.updateApplication(currentUser.uid, { 
                  paymentStatus: 'PAID',
                  receiptId: newReceiptId,
                  receiptDate: newReceiptDate
              });
              
              setPaymentStatus('PAID');
              setReceipt({ id: newReceiptId, date: newReceiptDate });
              alert("Payment Successful!");
          }
      } catch (e) {
          alert("Payment failed");
      } finally {
          setIsLoading(false);
      }
  };

  const handleSubmitVisa = async () => {
    setIsLoading(true);
    const currentUser = auth.currentUser;
    if (currentUser) {
        await FirebaseRepo.updateApplication(currentUser.uid, { status: ApplicationStatus.SUBMITTED });
        setStatus(ApplicationStatus.SUBMITTED);
    }
    setIsLoading(false);
  };

  const handleResubmit = async () => {
    setIsLoading(true);
    const currentUser = auth.currentUser;
    if (currentUser) {
        // Reset status to NEW so they can edit documents and re-process
        // Note: We keep the payment status as PAID usually, but let them re-upload docs
        await FirebaseRepo.updateApplication(currentUser.uid, { 
            status: ApplicationStatus.NEW,
            rejectionRemarks: null // Clear remarks on reset
        });
        setStatus(ApplicationStatus.NEW);
        setRejectionRemark(null);
        alert("Application reset. Please update your documents.");
    }
    setIsLoading(false);
  };

  // Check if all conditions are met for final submission
  const isFacultyReady = facultyConfirmationUrl && facultyTranscriptUrl && facultyAttendanceUrl;
  const isReadyToSubmit = 
      !!passportUrl && 
      !!photoUrl && 
      isFacultyReady && 
      paymentStatus === 'PAID';

  const getStatusTitle = () => {
    switch (status) {
      case ApplicationStatus.NEW: return str.startApp;
      case ApplicationStatus.WAITING_FACULTY: return str.facultyReview;
      case ApplicationStatus.DOCUMENTS_PENDING: return str.readySubmit;
      case ApplicationStatus.SUBMITTED: return str.submitted;
      case ApplicationStatus.APPROVED: return str.visaApproved;
      case ApplicationStatus.REJECTED: return str.visaRejected;
      default: return str.unknown;
    }
  };

  const checkExpiryWarning = () => {
      if (!visaExpiryDate) return false;
      const expiry = new Date(visaExpiryDate);
      const today = new Date();
      const threeMonthsLater = new Date();
      threeMonthsLater.setMonth(today.getMonth() + 3);
      
      return expiry <= threeMonthsLater;
  };

  const showExpiryWarning = checkExpiryWarning();

  // --- SUB-COMPONENTS ---
  const Header = () => (
    <div className="bg-white dark:bg-slate-900 px-6 pt-12 pb-4 flex justify-between items-center sticky top-0 z-40 border-b border-gray-100 dark:border-slate-800 transition-colors">
      <div>
        <h1 className="font-bold text-um-blue dark:text-blue-400 leading-none text-xl">VISA Mate</h1>
        <p className="text-[10px] text-slate-400 dark:text-slate-500 font-medium tracking-wider mt-0.5">UNIVERSITI MALAYA</p>
      </div>
      <div className="flex items-center gap-2">
        <button 
           onClick={toggleTheme}
           className="w-8 h-8 flex items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
           {isDarkMode ? <Sun size={16} /> : <Moon size={16} />}
        </button>
        <button 
           onClick={() => setLang(lang === 'en' ? 'ms' : 'en')}
           className="flex items-center gap-1 text-xs font-bold text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-3 py-1.5 rounded-full"
        >
           <Globe size={14} /> {lang.toUpperCase()}
        </button>
        <button 
            onClick={onLogout}
            className="w-8 h-8 bg-um-lightBlue dark:bg-slate-800 text-um-blue dark:text-blue-400 font-bold rounded-full flex items-center justify-center hover:bg-um-blue hover:text-white transition-colors"
        >
          {matricNo.charAt(0).toUpperCase()}
        </button>
      </div>
    </div>
  );

  const StatusCard = () => {
    const isRejected = status === ApplicationStatus.REJECTED;
    const isApproved = status === ApplicationStatus.APPROVED;
    const isSubmitted = status === ApplicationStatus.SUBMITTED;

    let bgColor = "bg-orange-50 dark:bg-orange-900/30";
    let iconColor = "text-um-blue dark:text-blue-400";
    let icon = <FileText size={28} />;

    if (isSubmitted) {
        bgColor = "bg-blue-50 dark:bg-blue-900/30";
        iconColor = "text-blue-600 dark:text-blue-400";
        icon = <CheckCircle2 size={28} />;
    } else if (isApproved) {
        bgColor = "bg-green-100 dark:bg-green-900/30";
        iconColor = "text-green-600 dark:text-green-400";
        icon = <CheckCircle2 size={28} />;
    } else if (isRejected) {
        bgColor = "bg-red-50 dark:bg-red-900/30";
        iconColor = "text-red-600 dark:text-red-400";
        icon = <XCircle size={28} />;
    }

    return (
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-sm border border-slate-100 dark:border-slate-800 mb-6 transition-colors">
            <div className="flex justify-between items-start mb-4">
                <span className="text-slate-500 dark:text-slate-400 text-xs font-medium uppercase tracking-wide">{str.currStatus}</span>
                <span className="text-slate-400 dark:text-slate-500 text-xs">ID: {matricNo}</span>
            </div>
            <div className="flex items-center gap-4 mb-6">
                <div className={`w-14 h-14 rounded-full flex items-center justify-center ${bgColor} ${iconColor}`}>
                {icon}
                </div>
                <div>
                <h2 className={`text-xl font-bold ${isRejected ? 'text-red-600 dark:text-red-400' : 'text-slate-900 dark:text-white'}`}>{getStatusTitle()}</h2>
                <p className="text-slate-500 dark:text-slate-400 text-sm">
                    {status === ApplicationStatus.NEW && str.uploadDocs}
                    {status === ApplicationStatus.WAITING_FACULTY && str.waitingFaculty}
                    {status === ApplicationStatus.DOCUMENTS_PENDING && str.completePay}
                    {status === ApplicationStatus.SUBMITTED && str.underReview}
                    {status === ApplicationStatus.REJECTED && str.rejectedDesc}
                </p>
                </div>
            </div>

            {isRejected && rejectionRemark && (
                <div className="mt-2 bg-red-100 dark:bg-red-900/30 rounded-xl p-4 border border-red-200 dark:border-red-800">
                    <p className="text-xs font-bold text-red-700 dark:text-red-400 uppercase tracking-wide mb-1">{str.remarks}:</p>
                    <p className="text-sm text-red-800 dark:text-red-300">{rejectionRemark}</p>
                </div>
            )}
        </div>
    );
  };

  // --- TAB VIEWS ---
  const HomeView = () => (
    <div className="px-6 pb-32 animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      {/* 1. Renewal Deadline Alert */}
      {showExpiryWarning && (
          <div className="mb-6 bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-800 rounded-2xl p-4 flex items-start gap-3">
              <AlertCircle className="text-red-600 dark:text-red-400 shrink-0" size={24} />
              <div>
                  <h3 className="font-bold text-red-700 dark:text-red-400 text-sm">{str.urgent}</h3>
                  <p className="text-xs text-red-600 dark:text-red-300 mt-1">
                      {str.renewBy} <span className="font-semibold">{new Date(visaExpiryDate).toLocaleDateString()}</span>.
                  </p>
              </div>
          </div>
      )}

      <div className="mb-6">
        <div className="flex items-center gap-2 text-slate-400 dark:text-slate-500 text-sm mb-1">
          <School size={14} className="text-um-blue dark:text-blue-400" />
          <span>{str.studentPortal}</span>
        </div>
        <h1 className="text-3xl font-bold text-um-blue dark:text-blue-400 mb-1">{matricNo}</h1>
        <p className="text-slate-500 dark:text-slate-400 text-xs">{str.matric}</p>
      </div>

      <StatusCard />

      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-100 dark:border-slate-800 shadow-sm mb-6 transition-colors">
        <h3 className="font-bold text-lg text-slate-900 dark:text-white mb-4">{str.actionChecklist}</h3>
        
        {/* 1. Passport */}
        <div className="flex items-center gap-3 mb-4 opacity-100">
           <div className={`w-6 h-6 rounded-full flex items-center justify-center ${passportUrl ? 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400' : 'bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500'}`}>
              <CheckCircle2 size={14} />
           </div>
           <span className={`text-sm ${passportUrl ? 'text-slate-800 dark:text-slate-300 line-through' : 'text-slate-600 dark:text-slate-400'}`}>{str.upPassport}</span>
        </div>

        {/* 2. Photo */}
        <div className="flex items-center gap-3 mb-4 opacity-100">
           <div className={`w-6 h-6 rounded-full flex items-center justify-center ${photoUrl ? 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400' : 'bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500'}`}>
              <CheckCircle2 size={14} />
           </div>
           <span className={`text-sm ${photoUrl ? 'text-slate-800 dark:text-slate-300 line-through' : 'text-slate-600 dark:text-slate-400'}`}>{str.upPhoto}</span>
        </div>

        {/* 3. Faculty */}
        <div className="flex items-center gap-3 mb-4 opacity-100">
           <div className={`w-6 h-6 rounded-full flex items-center justify-center ${isFacultyReady ? 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400' : 'bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500'}`}>
              <CheckCircle2 size={14} />
           </div>
           <span className={`text-sm ${isFacultyReady ? 'text-slate-800 dark:text-slate-300 line-through' : 'text-slate-600 dark:text-slate-400'}`}>{str.facSupport}</span>
        </div>

        {/* 4. Payment */}
        <div className="flex items-center gap-3 opacity-100">
           <div className={`w-6 h-6 rounded-full flex items-center justify-center ${paymentStatus === 'PAID' ? 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400' : 'bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500'}`}>
              <CheckCircle2 size={14} />
           </div>
           <span className={`text-sm ${paymentStatus === 'PAID' ? 'text-slate-800 dark:text-slate-300 line-through' : 'text-slate-600 dark:text-slate-400'}`}>{str.payFees}</span>
        </div>
      </div>

      {status === ApplicationStatus.REJECTED ? (
          <button 
            onClick={handleResubmit}
            className="w-full py-4 rounded-2xl font-bold flex items-center justify-center gap-2 transition-all bg-red-600 text-white shadow-xl shadow-red-900/20 hover:bg-red-700"
          >
             <RefreshCcw size={20} /> {str.resubmitVisa}
          </button>
      ) : (
          status !== ApplicationStatus.SUBMITTED && status !== ApplicationStatus.APPROVED && (
            <button 
                onClick={handleSubmitVisa}
                disabled={!isReadyToSubmit}
                className={`w-full py-4 rounded-2xl font-bold flex items-center justify-center gap-2 transition-all
                    ${isReadyToSubmit 
                        ? 'bg-um-blue dark:bg-blue-600 text-white shadow-xl shadow-um-blue/20 dark:shadow-blue-900/30 animate-pulse' 
                        : 'bg-slate-200 dark:bg-slate-800 text-slate-400 dark:text-slate-600 cursor-not-allowed'}`}
            >
                {isReadyToSubmit ? (
                    <> <Plane size={20} /> {str.submitVisa} </>
                ) : (
                    <> <Lock size={20} /> {str.locked} </>
                )}
            </button>
          )
      )}
    </div>
  );

  const DocumentsView = () => (
    <div className="px-6 pb-32 pt-6">
      <h2 className="text-2xl font-bold text-um-blue dark:text-blue-400 mb-2">{str.reqDocs}</h2>
      <p className="text-slate-500 dark:text-slate-400 text-sm mb-6">{str.docNote}</p>

      {/* 1. Passport Upload */}
      <div className="mb-6">
         <div className="flex items-center gap-2 mb-2">
            <h4 className="font-semibold text-slate-900 dark:text-white text-sm">{str.validPass}</h4>
            {/* Info Icon */}
            <div className="group relative">
                <Info size={14} className="text-slate-400 dark:text-slate-500 cursor-help" />
                <div className="absolute left-0 bottom-6 bg-slate-800 dark:bg-slate-700 text-white text-[10px] p-2 rounded w-48 hidden group-hover:block z-50 shadow-lg">
                    Scan all pages including empty ones. Ensure PDF is under 5MB.
                </div>
            </div>
         </div>
         <FileUpload 
            currentImage={passportUrl} 
            onImageSelected={(f) => handleUpload(f, 'passport')} 
            disabled={status === ApplicationStatus.SUBMITTED}
            accept=".pdf,.docx,.doc"
            label="Upload Passport Document"
            description="PDF or DOCX only"
         />
      </div>

      {/* 2. Photo Upload */}
      <div className="mb-6">
         <div className="flex items-center gap-2 mb-2">
            <h4 className="font-semibold text-slate-900 dark:text-white text-sm">{str.passPhoto}</h4>
            <div className="group relative">
                <Info size={14} className="text-slate-400 dark:text-slate-500 cursor-help" />
                <div className="absolute left-0 bottom-6 bg-slate-800 dark:bg-slate-700 text-white text-[10px] p-2 rounded w-48 hidden group-hover:block z-50 shadow-lg">
                    Blue background. Size: 35mm x 50mm. Face must be clearly visible.
                </div>
            </div>
         </div>
         <FileUpload 
            currentImage={photoUrl} 
            onImageSelected={(f) => handleUpload(f, 'photo')} 
            disabled={status === ApplicationStatus.SUBMITTED} 
            accept="image/*"
            label="Upload Passport Photo"
            description="Tap to capture or upload"
         />
      </div>

      {/* 3. Faculty Section */}
      <div className="bg-[#E3EFFB] dark:bg-slate-800 p-5 rounded-2xl transition-colors">
         <h3 className="font-bold text-um-blue dark:text-blue-400 mb-2 flex items-center gap-2">
            <Building size={20} className="text-um-blue dark:text-blue-400" strokeWidth={2} /> {str.facSupport}
         </h3>
         
         {!isFacultyReady ? (
            <div>
               <p className="text-sm text-um-blue dark:text-blue-300 mb-4 leading-relaxed">{str.needFaculty}</p>
               
               {/* Progress Indicators */}
               {status === ApplicationStatus.WAITING_FACULTY && (
                   <div className="mb-4 space-y-2">
                       <div className="flex items-center gap-2 text-xs">
                           {facultyConfirmationUrl ? <CheckCircle2 size={12} className="text-green-600 dark:text-green-400" /> : <Clock size={12} className="text-slate-400 dark:text-slate-500" />}
                           <span className={facultyConfirmationUrl ? "text-green-700 dark:text-green-300 font-medium" : "text-slate-500 dark:text-slate-400"}>Confirmation Letter</span>
                       </div>
                       <div className="flex items-center gap-2 text-xs">
                           {facultyTranscriptUrl ? <CheckCircle2 size={12} className="text-green-600 dark:text-green-400" /> : <Clock size={12} className="text-slate-400 dark:text-slate-500" />}
                           <span className={facultyTranscriptUrl ? "text-green-700 dark:text-green-300 font-medium" : "text-slate-500 dark:text-slate-400"}>Result Transcript</span>
                       </div>
                       <div className="flex items-center gap-2 text-xs">
                           {facultyAttendanceUrl ? <CheckCircle2 size={12} className="text-green-600 dark:text-green-400" /> : <Clock size={12} className="text-slate-400 dark:text-slate-500" />}
                           <span className={facultyAttendanceUrl ? "text-green-700 dark:text-green-300 font-medium" : "text-slate-500 dark:text-slate-400"}>Attendance Report</span>
                       </div>
                   </div>
               )}

               {status === ApplicationStatus.NEW && (
                   <button 
                     onClick={() => setIsModalOpen(true)}
                     className="w-full bg-um-blue dark:bg-blue-600 text-white py-2.5 rounded-xl text-sm font-semibold hover:bg-um-blue/90 dark:hover:bg-blue-500 shadow-lg shadow-um-blue/10 dark:shadow-blue-900/30"
                   >
                     {str.requestFac}
                   </button>
               )}
               {status === ApplicationStatus.WAITING_FACULTY && (
                   <div className="flex items-center gap-2 text-amber-700 dark:text-amber-400 bg-white/50 dark:bg-slate-900/50 p-2.5 rounded-xl border border-amber-100 dark:border-amber-900/30 justify-center">
                       <Clock size={16} /> <span className="text-sm font-semibold">{str.reqSent}</span>
                   </div>
               )}
            </div>
         ) : (
            <div className="flex items-center gap-3 bg-white dark:bg-slate-900 p-3 rounded-xl border border-blue-100 dark:border-slate-700 shadow-sm">
                <FileText className="text-green-600 dark:text-green-400" size={24} />
                <div>
                    <p className="text-sm font-bold text-slate-900 dark:text-white">{str.facUploaded}</p>
                    <p className="text-xs text-green-600 dark:text-green-400">{str.facDocsList}</p>
                </div>
                <CheckCircle2 className="text-green-500 dark:text-green-400 ml-auto" size={20} />
            </div>
         )}
      </div>
    </div>
  );

  const PaymentView = () => (
    <div className="px-6 py-6 pb-32">
      <h2 className="text-2xl font-bold text-um-blue dark:text-blue-400 mb-6 flex items-center gap-2"><CreditCard /> {str.fees}</h2>
      
      <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-800 mb-6 transition-colors">
         <div className="space-y-4 mb-6">
            <div className="flex justify-between text-sm">
               <span className="text-slate-600 dark:text-slate-400">{str.baseFee}</span>
               <span className="font-semibold text-slate-900 dark:text-white">RM 530.00</span>
            </div>
            <div className="flex justify-between text-sm">
               <span className="text-slate-600 dark:text-slate-400">{str.procFee}</span>
               <span className="font-semibold text-slate-900 dark:text-white">RM 50.00</span>
            </div>
            <div className="h-px bg-slate-100 dark:bg-slate-800 my-2"></div>
            <div className="flex justify-between text-lg font-bold text-um-blue dark:text-blue-400">
               <span>{str.total}</span>
               <span>RM 580.00</span>
            </div>
         </div>
      </div>

      {paymentStatus === 'PAID' ? (
          <>
            <div className="bg-green-50 dark:bg-green-900/20 p-6 rounded-3xl border border-green-100 dark:border-green-800 flex flex-col items-center text-center mb-6">
                <CheckCircle2 size={48} className="text-green-500 dark:text-green-400 mb-3" />
                <h3 className="font-bold text-green-800 dark:text-green-300 text-lg">{str.payComplete}</h3>
                <p className="text-green-700 dark:text-green-400 text-sm">RM 580.00 has been received.</p>
            </div>
            {/* 4. Digital Receipt Display */}
            {receipt && (
                <div className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 border-dashed rounded-xl p-4 relative">
                    <div className="absolute top-0 right-0 p-2 text-slate-300 dark:text-slate-600"><Receipt size={40} opacity={0.2} /></div>
                    <p className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-2">Digital Receipt</p>
                    <div className="text-sm text-slate-700 dark:text-slate-300 font-mono">
                        <p>ID: {receipt.id}</p>
                        <p>Date: {receipt.date}</p>
                    </div>
                </div>
            )}
          </>
      ) : (
          <button 
             onClick={handlePayment}
             disabled={isLoading}
             className="w-full bg-um-blue dark:bg-blue-600 text-white py-4 rounded-xl font-bold hover:bg-um-blue/90 dark:hover:bg-blue-500 transition-colors flex items-center justify-center gap-2 shadow-lg shadow-um-blue/20 dark:shadow-blue-900/30"
          >
             {isLoading ? "Processing..." : str.payNow}
          </button>
      )}
    </div>
  );

  const ContactView = () => {
     const [subject, setSubject] = useState("");
     const [msg, setMsg] = useState("");
     const [sent, setSent] = useState(false);

     const handleSend = () => {
         if(!subject || !msg) return;
         setSent(true);
         // Reset after 3 seconds
         setTimeout(() => {
             setSent(false);
             setSubject("");
             setMsg("");
         }, 3000);
     };

     return (
        <div className="px-6 py-6 pb-32">
            <h2 className="text-2xl font-bold text-um-blue dark:text-blue-400 mb-6">{str.help}</h2>
            <div className="space-y-4 mb-8">
            <button className="w-full bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-100 dark:border-slate-800 flex items-center justify-between shadow-sm transition-colors">
                <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-slate-50 dark:bg-slate-800 rounded-full flex items-center justify-center text-slate-600 dark:text-slate-400">
                        <Phone size={20} />
                    </div>
                    <div className="text-left">
                        <h4 className="font-semibold text-sm text-slate-900 dark:text-white">{str.hotline}</h4>
                        <p className="text-xs text-slate-500 dark:text-slate-400">+60 3-7967 4645</p>
                    </div>
                </div>
            </button>
            </div>

            {/* 5. In-App Communication Channel */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-100 dark:border-slate-800 shadow-sm transition-colors">
                <h3 className="font-bold text-slate-900 dark:text-white mb-4">{str.contactForm}</h3>
                {sent ? (
                    <div className="bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 p-4 rounded-xl text-center font-semibold">
                        {str.msgSent}
                    </div>
                ) : (
                    <div className="space-y-4">
                        <div>
                            <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 ml-1">{str.subject}</label>
                            <input 
                                value={subject}
                                onChange={e => setSubject(e.target.value)}
                                className="w-full mt-1 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-um-blue dark:focus:border-blue-500 transition-colors"
                            />
                        </div>
                        <div>
                            <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 ml-1">{str.message}</label>
                            <textarea 
                                value={msg}
                                onChange={e => setMsg(e.target.value)}
                                className="w-full mt-1 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-um-blue dark:focus:border-blue-500 h-24 resize-none transition-colors"
                            ></textarea>
                        </div>
                        <button 
                            onClick={handleSend}
                            className="w-full bg-slate-800 dark:bg-slate-700 text-white py-3 rounded-xl font-bold text-sm hover:bg-slate-900 dark:hover:bg-slate-600 transition-colors"
                        >
                            {str.sendMsg}
                        </button>
                    </div>
                )}
            </div>
        </div>
     );
  };

  return (
    <div className="bg-gray-50 dark:bg-slate-950 min-h-screen font-sans selection:bg-um-blue selection:text-white transition-colors duration-300">
      <Header />
      <main className="max-w-md mx-auto w-full md:max-w-2xl min-h-full">
        {activeTab === 'HOME' && <HomeView />}
        {activeTab === 'DOCUMENTS' && <DocumentsView />}
        {activeTab === 'PAYMENT' && <PaymentView />}
        {activeTab === 'CONTACT' && <ContactView />}
      </main>
      <BottomNav activeTab={activeTab} onTabChange={setActiveTab} />
      <FacultyModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onRequest={handleRequestFaculty}
        isLoading={isLoading}
      />
    </div>
  );
};

export default StudentDashboard;