import React, { useState, useEffect } from 'react';
import { LogOut, Clock, GraduationCap, Upload, FileText, CheckCircle2, AlertCircle, Sun, Moon, School } from 'lucide-react';
import { FirebaseRepo } from '../services/mockFirebase';
import { StudentApplication, ApplicationStatus } from '../types';

interface FacultyDashboardProps {
  onLogout: () => void;
  isDarkMode: boolean;
  toggleTheme: () => void;
}

const FacultyDashboard: React.FC<FacultyDashboardProps> = ({ onLogout, isDarkMode, toggleTheme }) => {
  const [applications, setApplications] = useState<StudentApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploadingState, setUploadingState] = useState<{id: string, type: 'confirmation' | 'transcript' | 'attendance'} | null>(null);

  const fetchApps = async () => {
    setLoading(true);
    const all = await FirebaseRepo.getAllApplications();
    const pending = all.filter(app => app.status === ApplicationStatus.WAITING_FACULTY);
    setApplications(pending);
    setLoading(false);
  };

  useEffect(() => {
    fetchApps();
  }, []);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>, studentId: string, type: 'confirmation' | 'transcript' | 'attendance') => {
    if (e.target.files && e.target.files[0]) {
        const file = e.target.files[0];
        setUploadingState({ id: studentId, type });
        
        try {
            // 1. Upload the file
            const url = await FirebaseRepo.uploadFacultyDoc(studentId, file, type);
            
            // 2. Update state optimistically and in DB
            const updates: Partial<StudentApplication> = {};
            if (type === 'confirmation') updates.facultyConfirmationUrl = url;
            else if (type === 'transcript') updates.facultyTranscriptUrl = url;
            else updates.facultyAttendanceUrl = url;
            
            // Check completeness logic
            // To do this accurately without refetching, we look at the existing app in state + the new upload
            const currentApp = applications.find(a => a.userId === studentId);
            const hasConf = type === 'confirmation' ? true : !!currentApp?.facultyConfirmationUrl;
            const hasTrans = type === 'transcript' ? true : !!currentApp?.facultyTranscriptUrl;
            const hasAtt = type === 'attendance' ? true : !!currentApp?.facultyAttendanceUrl;

            // If all 3 are present, update status
            if (hasConf && hasTrans && hasAtt) {
                 updates.facultyApproved = true;
                 updates.status = ApplicationStatus.DOCUMENTS_PENDING;
            }

            await FirebaseRepo.updateApplication(studentId, updates);

            alert(`Document uploaded for ${studentId}.`);
            fetchApps(); 
        } catch (error) {
            console.error(error);
            alert("Upload failed.");
        } finally {
            setUploadingState(null);
        }
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-950 font-sans selection:bg-um-blue selection:text-white transition-colors duration-300">
      {/* Header */}
      <header className="bg-white dark:bg-slate-900 px-6 py-4 flex justify-between items-center border-b border-gray-100 dark:border-slate-800 sticky top-0 z-40 transition-colors">
        <div>
           <h1 className="font-bold text-um-blue dark:text-blue-400 leading-none text-lg">Faculty Portal</h1>
           <p className="text-[10px] text-slate-400 dark:text-slate-500 font-medium tracking-wider mt-0.5">Document Upload System</p>
        </div>
        <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
                <p className="text-sm font-bold text-slate-900 dark:text-white">Dr. Sarah</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">Faculty Officer</p>
            </div>
            <button 
               onClick={toggleTheme}
               className="p-2 rounded-full text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
               {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            <button 
                onClick={onLogout} 
                className="w-10 h-10 rounded-full border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400 flex items-center justify-center transition-colors"
                title="Sign Out"
            >
                <LogOut size={20} />
            </button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto p-4 md:p-6 lg:p-8">
        
        {/* Request Section Header */}
        <div className="flex items-center gap-2 mb-4">
            <Clock className="text-um-blue dark:text-blue-400" size={24} />
            <h2 className="text-xl font-bold text-um-blue dark:text-blue-400">Pending Student Requests</h2>
        </div>

        {loading ? (
           <div className="flex justify-center py-12 text-slate-400 dark:text-slate-600">Loading requests...</div>
        ) : applications.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-12 shadow-sm border border-slate-100 dark:border-slate-800 flex flex-col items-center justify-center text-center mb-8 min-h-[320px] transition-colors">
                <div className="w-24 h-24 bg-slate-50 dark:bg-slate-800 rounded-full flex items-center justify-center mb-6 text-slate-400 dark:text-slate-500">
                    <GraduationCap size={48} strokeWidth={1.5} />
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">No Document Requests</h3>
                <p className="text-slate-500 dark:text-slate-400 max-w-sm">When students request faculty documents, they will appear here.</p>
            </div>
        ) : (
            <div className="grid gap-4 mb-8">
                {applications.map(app => {
                    // Count pending items
                    const pendingCount = [!app.facultyConfirmationUrl, !app.facultyTranscriptUrl, !app.facultyAttendanceUrl].filter(Boolean).length;
                    
                    return (
                    <div key={app.userId} className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-100 dark:border-slate-800 shadow-sm flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 transition-colors">
                        <div className="flex items-start gap-4">
                            <div className="w-12 h-12 bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400 rounded-full flex items-center justify-center font-bold text-lg shrink-0">
                                {app.userId.charAt(0)}
                            </div>
                            <div>
                                <h3 className="font-bold text-slate-900 dark:text-white">{app.userId}</h3>
                                <p className="text-sm text-slate-500 dark:text-slate-400 mb-1">{app.email}</p>
                                <div className="flex items-center gap-2 text-xs text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/20 px-2 py-0.5 rounded w-fit font-medium">
                                    <AlertCircle size={12} /> {pendingCount} Document{pendingCount > 1 ? 's' : ''} Pending
                                </div>
                            </div>
                        </div>
                        
                        <div className="w-full lg:w-auto flex flex-col gap-3 min-w-[320px]">
                             {/* 1. Confirmation Letter */}
                             <div className="flex items-center justify-between gap-4 bg-slate-50 dark:bg-slate-800 p-3 rounded-xl border border-slate-100 dark:border-slate-700">
                                <div className="flex items-center gap-2">
                                    {app.facultyConfirmationUrl ? <CheckCircle2 size={16} className="text-green-500 dark:text-green-400" /> : <FileText size={16} className="text-slate-400 dark:text-slate-500" />}
                                    <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">Confirmation Letter</span>
                                </div>
                                <div className="relative">
                                    <input 
                                        type="file" 
                                        id={`conf-${app.userId}`}
                                        className="hidden" 
                                        onChange={(e) => handleFileChange(e, app.userId, 'confirmation')}
                                        disabled={!!app.facultyConfirmationUrl}
                                    />
                                    <label 
                                        htmlFor={`conf-${app.userId}`}
                                        className={`cursor-pointer px-4 py-1.5 rounded-lg text-xs font-bold transition-colors ${app.facultyConfirmationUrl ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 cursor-default' : 'bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-600 text-slate-600 dark:text-slate-200'}`}
                                    >
                                        {app.facultyConfirmationUrl ? "Uploaded" : "Upload"}
                                    </label>
                                </div>
                             </div>

                             {/* 2. Transcript */}
                             <div className="flex items-center justify-between gap-4 bg-slate-50 dark:bg-slate-800 p-3 rounded-xl border border-slate-100 dark:border-slate-700">
                                <div className="flex items-center gap-2">
                                    {app.facultyTranscriptUrl ? <CheckCircle2 size={16} className="text-green-500 dark:text-green-400" /> : <FileText size={16} className="text-slate-400 dark:text-slate-500" />}
                                    <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">Latest Transcript</span>
                                </div>
                                <div className="relative">
                                    <input 
                                        type="file" 
                                        id={`trans-${app.userId}`}
                                        className="hidden" 
                                        onChange={(e) => handleFileChange(e, app.userId, 'transcript')}
                                        disabled={!!app.facultyTranscriptUrl}
                                    />
                                    <label 
                                        htmlFor={`trans-${app.userId}`}
                                        className={`cursor-pointer px-4 py-1.5 rounded-lg text-xs font-bold transition-colors ${app.facultyTranscriptUrl ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 cursor-default' : 'bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-600 text-slate-600 dark:text-slate-200'}`}
                                    >
                                        {app.facultyTranscriptUrl ? "Uploaded" : "Upload"}
                                    </label>
                                </div>
                             </div>

                             {/* 3. Attendance */}
                             <div className="flex items-center justify-between gap-4 bg-slate-50 dark:bg-slate-800 p-3 rounded-xl border border-slate-100 dark:border-slate-700">
                                <div className="flex items-center gap-2">
                                    {app.facultyAttendanceUrl ? <CheckCircle2 size={16} className="text-green-500 dark:text-green-400" /> : <FileText size={16} className="text-slate-400 dark:text-slate-500" />}
                                    <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">Attendance Report</span>
                                </div>
                                <div className="relative">
                                    <input 
                                        type="file" 
                                        id={`att-${app.userId}`}
                                        className="hidden" 
                                        onChange={(e) => handleFileChange(e, app.userId, 'attendance')}
                                        disabled={!!app.facultyAttendanceUrl}
                                    />
                                    <label 
                                        htmlFor={`att-${app.userId}`}
                                        className={`cursor-pointer px-4 py-1.5 rounded-lg text-xs font-bold transition-colors ${app.facultyAttendanceUrl ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 cursor-default' : 'bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-600 text-slate-600 dark:text-slate-200'}`}
                                    >
                                        {app.facultyAttendanceUrl ? "Uploaded" : "Upload"}
                                    </label>
                                </div>
                             </div>
                        </div>
                    </div>
                )})}
            </div>
        )}
      </main>
    </div>
  );
};

export default FacultyDashboard;