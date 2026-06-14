import React from 'react';
import { Loader2 } from 'lucide-react';

const LoadingOverlay: React.FC = () => {
  return (
    <div className="absolute inset-0 bg-white/80 backdrop-blur-sm z-50 flex items-center justify-center rounded-xl">
      <div className="flex flex-col items-center gap-3">
        <Loader2 className="w-10 h-10 text-biscay-900 animate-spin" />
        <p className="text-biscay-900 font-medium animate-pulse">Processing...</p>
      </div>
    </div>
  );
};

export default LoadingOverlay;
