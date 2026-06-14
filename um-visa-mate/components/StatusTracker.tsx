import React from 'react';
import { ApplicationStatus } from '../types';
import { 
  CheckCircle2, 
  Clock, 
  FileText, 
  Send, 
  AlertCircle,
  XCircle
} from 'lucide-react';

interface StatusTrackerProps {
  status: ApplicationStatus;
}

const StatusTracker: React.FC<StatusTrackerProps> = ({ status }) => {
  
  const getStatusConfig = (s: ApplicationStatus) => {
    switch (s) {
      case ApplicationStatus.NEW:
        return {
          color: "bg-slate-100 text-slate-600 border-slate-200",
          icon: <FileText className="w-8 h-8" />,
          title: "Application Not Started",
          desc: "Please upload your documents to begin."
        };
      case ApplicationStatus.WAITING_FACULTY:
        return {
          color: "bg-amber-50 text-amber-700 border-amber-200",
          icon: <Clock className="w-8 h-8" />,
          title: "Waiting for Faculty",
          desc: "Your request is pending faculty approval."
        };
      case ApplicationStatus.DOCUMENTS_PENDING:
        return {
          color: "bg-blue-50 text-blue-700 border-blue-200",
          icon: <CheckCircle2 className="w-8 h-8" />,
          title: "Faculty Approved",
          desc: "Ready to submit to the Visa Unit."
        };
      case ApplicationStatus.SUBMITTED:
        return {
          color: "bg-indigo-50 text-indigo-700 border-indigo-200",
          icon: <Send className="w-8 h-8" />,
          title: "Under Review",
          desc: "Application submitted to Visa Unit."
        };
      case ApplicationStatus.APPROVED:
        return {
          color: "bg-emerald-50 text-emerald-700 border-emerald-200",
          icon: <CheckCircle2 className="w-8 h-8" />,
          title: "Visa Approved",
          desc: "Congratulations! Your visa process is complete."
        };
      case ApplicationStatus.REJECTED:
        return {
          color: "bg-red-50 text-red-700 border-red-200",
          icon: <XCircle className="w-8 h-8" />,
          title: "Application Rejected",
          desc: "Please contact administration for details."
        };
      default:
        return {
          color: "bg-gray-100 text-gray-600",
          icon: <AlertCircle className="w-8 h-8" />,
          title: "Unknown Status",
          desc: ""
        };
    }
  };

  const config = getStatusConfig(status);

  return (
    <div className={`w-full p-6 rounded-2xl border ${config.color} transition-all duration-300 shadow-sm flex items-center gap-5`}>
      <div className="p-3 bg-white bg-opacity-60 rounded-full shadow-sm backdrop-blur-sm">
        {config.icon}
      </div>
      <div>
        <h2 className="text-xl font-bold tracking-tight">{config.title}</h2>
        <p className="opacity-90 text-sm font-medium mt-1">{config.desc}</p>
      </div>
    </div>
  );
};

export default StatusTracker;
