import React from 'react';
import { X, FileText, Send } from 'lucide-react';

interface FacultyModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRequest: () => void;
  isLoading: boolean;
}

const FacultyModal: React.FC<FacultyModalProps> = ({ isOpen, onClose, onRequest, isLoading }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="bg-white dark:bg-slate-900 rounded-3xl w-full max-w-sm overflow-hidden shadow-2xl relative animate-in fade-in zoom-in duration-200 transition-colors">
        
        {/* Header */}
        <div className="flex justify-between items-center p-6 pb-2">
           <h3 className="text-xl font-bold text-slate-900 dark:text-white">Request Faculty Documents</h3>
           <button onClick={onClose} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full text-slate-400">
             <X size={20} />
           </button>
        </div>

        <div className="px-6 py-2">
          <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">
            Send a request to your Faculty Officer to upload the required documents.
          </p>
        </div>

        {/* List */}
        <div className="px-6 py-4 space-y-3">
           <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">Documents to be requested:</p>
           <div className="flex items-center gap-3 text-slate-600 dark:text-slate-400">
              <FileText size={18} className="text-slate-400 dark:text-slate-500" />
              <span className="text-sm">Confirmation Letter</span>
           </div>
           <div className="flex items-center gap-3 text-slate-600 dark:text-slate-400">
              <FileText size={18} className="text-slate-400 dark:text-slate-500" />
              <span className="text-sm">Latest Result Transcript</span>
           </div>
           <div className="flex items-center gap-3 text-slate-600 dark:text-slate-400">
              <FileText size={18} className="text-slate-400 dark:text-slate-500" />
              <span className="text-sm">Attendance Report</span>
           </div>
        </div>

        {/* Text Area */}
        <div className="px-6 py-2">
           <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 mb-2">Additional Message (Optional)</p>
           <textarea 
             className="w-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-xl p-3 text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-um-blue dark:focus:ring-blue-500 focus:outline-none resize-none h-24 transition-colors"
             placeholder="Add any specific notes for the faculty..."
           ></textarea>
        </div>

        {/* Actions */}
        <div className="p-6 flex gap-3">
          <button 
            onClick={onClose}
            className="flex-1 py-3 px-4 rounded-xl border border-um-blue dark:border-blue-500 text-um-blue dark:text-blue-400 font-semibold text-sm hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            Cancel
          </button>
          <button 
            onClick={onRequest}
            disabled={isLoading}
            className="flex-1 py-3 px-4 rounded-xl bg-um-blue dark:bg-blue-600 text-white font-semibold text-sm hover:bg-um-blue/90 dark:hover:bg-blue-500 flex items-center justify-center gap-2 transition-colors"
          >
            {isLoading ? "Sending..." : <> <Send size={16} /> Send Request </>}
          </button>
        </div>
      </div>
    </div>
  );
};

export default FacultyModal;