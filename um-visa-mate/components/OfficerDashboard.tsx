import React, { useState, useEffect } from 'react';
import { LogOut, Search, CheckCircle, XCircle, ExternalLink, Sun, Moon, AlertTriangle, X, School } from 'lucide-react';
import { FirebaseRepo } from '../services/mockFirebase';
import { StudentApplication, ApplicationStatus } from '../types';

interface OfficerDashboardProps {
  onLogout: () => void;
  isDarkMode: boolean;
  toggleTheme: () => void;
}

const OfficerDashboard: React.FC<OfficerDashboardProps> = ({ onLogout, isDarkMode, toggleTheme }) => {
  const [applications, setApplications] = useState<StudentApplication[]>([]);
  const [filter, setFilter] = useState<'PENDING' | 'APPROVED' | 'REJECTED'>('PENDING');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  // Rejection Modal State
  const [isRejectModalOpen, setIsRejectModalOpen] = useState(false);
  const [selectedAppId, setSelectedAppId] = useState<string | null>(null);
  const [rejectionRemark, setRejectionRemark] = useState("");

  const fetchApps = async () => {
    setLoading(true);
    const all = await FirebaseRepo.getAllApplications();
    setApplications(all);
    setLoading(false);
  };

  useEffect(() => {
    fetchApps();
  }, []);

  const handleApprove = async (userId: string) => {
    if(window.confirm("Are you sure you want to approve this application?")) {
        await FirebaseRepo.updateApplication(userId, { status: ApplicationStatus.APPROVED });
        fetchApps();
    }
  };

  const openRejectModal = (userId: string) => {
      setSelectedAppId(userId);
      setRejectionRemark("");
      setIsRejectModalOpen(true);
  };

  const submitRejection = async () => {
      if (!selectedAppId || !rejectionRemark.trim()) {
          alert("Please enter a remark for rejection.");
          return;
      }
      
      await FirebaseRepo.updateApplication(selectedAppId, { 
          status: ApplicationStatus.REJECTED,
          rejectionRemarks: rejectionRemark
      });
      
      setIsRejectModalOpen(false);
      fetchApps();
  };

  const getFilteredApps = () => {
    let filtered = applications;
    
    if (filter === 'PENDING') {
        filtered = applications.filter(app => app.status === ApplicationStatus.SUBMITTED);
    } else if (filter === 'APPROVED') {
        filtered = applications.filter(app => app.status === ApplicationStatus.APPROVED);
    } else if (filter === 'REJECTED') {
        filtered = applications.filter(app => app.status === ApplicationStatus.REJECTED);
    }

    if (search) {
        filtered = filtered.filter(app => 
            app.name.toLowerCase().includes(search.toLowerCase()) || 
            app.userId.toLowerCase().includes(search.toLowerCase())
        );
    }

    return filtered;
  };

  const filteredList = getFilteredApps();

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-950 font-sans selection:bg-um-blue selection:text-white pb-12 transition-colors duration-300">
      {/* Header */}
      <header className="bg-white dark:bg-slate-900 px-6 py-4 flex justify-between items-center border-b border-gray-100 dark:border-slate-800 sticky top-0 z-40 transition-colors">
        <div>
           <h1 className="font-bold text-um-blue dark:text-blue-400 leading-none text-lg">Visa Officer Portal</h1>
           <p className="text-[10px] text-slate-400 dark:text-slate-500 font-medium tracking-wider mt-0.5">Application Review System</p>
        </div>
        <div className="flex items-center gap-4">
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

      <main className="max-w-6xl mx-auto p-4 md:p-6 lg:p-8">
        
        {/* Filter Bar */}
        <div className="mb-6 flex flex-wrap gap-2">
            <button 
                onClick={() => setFilter('PENDING')}
                className={`px-6 py-2 rounded-lg text-sm font-semibold transition-all flex-1 sm:flex-none text-center ${filter === 'PENDING' ? 'bg-um-blue text-white shadow-lg shadow-um-blue/20' : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700'}`}
            >
                Pending
            </button>
            <button 
                onClick={() => setFilter('APPROVED')}
                className={`px-6 py-2 rounded-lg text-sm font-semibold transition-all flex-1 sm:flex-none text-center ${filter === 'APPROVED' ? 'bg-green-600 text-white shadow-lg shadow-green-600/20' : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700'}`}
            >
                Approved
            </button>
            <button 
                onClick={() => setFilter('REJECTED')}
                className={`px-6 py-2 rounded-lg text-sm font-semibold transition-all flex-1 sm:flex-none text-center ${filter === 'REJECTED' ? 'bg-red-600 text-white shadow-lg shadow-red-600/20' : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700'}`}
            >
                Rejected
            </button>
        </div>

        {/* List */}
        <div className="space-y-4">
            {loading ? (
                <div className="text-center py-12 text-slate-400 dark:text-slate-600">Loading...</div>
            ) : filteredList.length === 0 ? (
                <div className="text-center py-12 bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 transition-colors">
                    <p className="text-slate-400 dark:text-slate-500 font-medium">No applications found in this category.</p>
                </div>
            ) : (
                filteredList.map(app => (
                    <div key={app.userId} className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-100 dark:border-slate-800 shadow-sm transition-colors">
                        <div className="flex flex-col lg:flex-row gap-6">
                            
                            {/* Info */}
                            <div className="flex-1">
                                <div className="flex items-start justify-between">
                                    <div>
                                        <h3 className="font-bold text-slate-900 dark:text-white text-lg">{app.name}</h3>
                                        <p className="text-slate-500 dark:text-slate-400 text-sm mb-4">{app.userId} • {app.email}</p>
                                    </div>
                                    {/* Status Badge for Rejected Tab */}
                                    {filter === 'REJECTED' && (
                                        <span className="bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 text-xs font-bold px-3 py-1 rounded-full">
                                            REJECTED
                                        </span>
                                    )}
                                </div>
                                
                                <div className="flex gap-4 mb-4">
                                   <div className="text-xs">
                                      <span className="block text-slate-400 dark:text-slate-500">Payment</span>
                                      <span className={`font-bold ${app.paymentStatus === 'PAID' ? 'text-green-600 dark:text-green-400' : 'text-red-500 dark:text-red-400'}`}>
                                         {app.paymentStatus}
                                      </span>
                                   </div>
                                </div>

                                {/* Remarks Display for Rejected */}
                                {app.rejectionRemarks && (
                                    <div className="mb-4 bg-red-50 dark:bg-red-900/10 border border-red-100 dark:border-red-900/30 p-3 rounded-xl">
                                        <p className="text-xs font-bold text-red-800 dark:text-red-400 mb-1">Rejection Remarks:</p>
                                        <p className="text-sm text-red-700 dark:text-red-300">{app.rejectionRemarks}</p>
                                    </div>
                                )}

                                {/* Documents Links */}
                                <div className="flex flex-wrap gap-2">
                                    {app.passportUrl && (
                                        <a href={app.passportUrl} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3 py-1.5 rounded-lg text-um-blue dark:text-blue-400 hover:bg-slate-100 dark:hover:bg-slate-700">
                                            <ExternalLink size={12} /> Passport
                                        </a>
                                    )}
                                    {app.photoUrl && (
                                        <a href={app.photoUrl} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3 py-1.5 rounded-lg text-um-blue dark:text-blue-400 hover:bg-slate-100 dark:hover:bg-slate-700">
                                            <ExternalLink size={12} /> Photo
                                        </a>
                                    )}
                                    {app.facultyConfirmationUrl && (
                                        <a href={app.facultyConfirmationUrl} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3 py-1.5 rounded-lg text-um-blue dark:text-blue-400 hover:bg-slate-100 dark:hover:bg-slate-700">
                                            <ExternalLink size={12} /> Confirmation Letter
                                        </a>
                                    )}
                                    {app.facultyTranscriptUrl && (
                                        <a href={app.facultyTranscriptUrl} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3 py-1.5 rounded-lg text-um-blue dark:text-blue-400 hover:bg-slate-100 dark:hover:bg-slate-700">
                                            <ExternalLink size={12} /> Transcript
                                        </a>
                                    )}
                                    {app.facultyAttendanceUrl && (
                                        <a href={app.facultyAttendanceUrl} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3 py-1.5 rounded-lg text-um-blue dark:text-blue-400 hover:bg-slate-100 dark:hover:bg-slate-700">
                                            <ExternalLink size={12} /> Attendance Report
                                        </a>
                                    )}
                                </div>
                            </div>

                            {/* Actions */}
                            {app.status === ApplicationStatus.SUBMITTED && (
                                <div className="flex flex-col gap-2 justify-center border-t lg:border-t-0 lg:border-l border-slate-100 dark:border-slate-800 pt-4 lg:pt-0 lg:pl-6 min-w-[140px]">
                                    <button 
                                        onClick={() => handleApprove(app.userId)}
                                        className="bg-green-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-green-700 flex items-center justify-center gap-2"
                                    >
                                        <CheckCircle size={16} /> Approve
                                    </button>
                                    <button 
                                        onClick={() => openRejectModal(app.userId)}
                                        className="bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 px-4 py-2 rounded-lg text-sm font-semibold hover:bg-red-100 dark:hover:bg-red-900/40 flex items-center justify-center gap-2"
                                    >
                                        <XCircle size={16} /> Reject
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                ))
            )}
        </div>

        {/* Rejection Modal */}
        {isRejectModalOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setIsRejectModalOpen(false)} />
                <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-3xl p-6 relative z-10 animate-in fade-in zoom-in duration-200 shadow-xl">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                           <AlertTriangle className="text-red-500" /> Reject Application
                        </h3>
                        <button onClick={() => setIsRejectModalOpen(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
                            <X size={24} />
                        </button>
                    </div>
                    
                    <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">
                        Please provide a reason for rejecting this application. The student will see this message.
                    </p>

                    <textarea
                        value={rejectionRemark}
                        onChange={(e) => setRejectionRemark(e.target.value)}
                        placeholder="e.g., Passport copy is blurry, Faculty letter missing signature..."
                        className="w-full h-32 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-500/50 resize-none mb-6"
                    />

                    <div className="flex gap-3">
                        <button 
                            onClick={() => setIsRejectModalOpen(false)}
                            className="flex-1 py-3 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 font-semibold hover:bg-slate-50 dark:hover:bg-slate-800"
                        >
                            Cancel
                        </button>
                        <button 
                            onClick={submitRejection}
                            className="flex-1 py-3 rounded-xl bg-red-600 text-white font-semibold hover:bg-red-700 shadow-lg shadow-red-600/20"
                        >
                            Confirm Reject
                        </button>
                    </div>
                </div>
            </div>
        )}
      </main>
    </div>
  );
};

export default OfficerDashboard;