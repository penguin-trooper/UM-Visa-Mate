import React, { useRef, useState, useEffect } from 'react';
import { Camera, Upload, X, FileText } from 'lucide-react';

interface FileUploadProps {
  currentImage: string | null;
  onImageSelected: (file: File) => void;
  disabled?: boolean;
  accept?: string;
  label?: string;
  description?: string;
}

const FileUpload: React.FC<FileUploadProps> = ({ 
  currentImage, 
  onImageSelected, 
  disabled,
  accept = "image/*",
  label = "Upload Photo",
  description = "Tap to capture or upload"
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(currentImage);
  const [fileType, setFileType] = useState<'image' | 'document'>('image');
  const [fileName, setFileName] = useState<string | null>(null);

  useEffect(() => {
    if (currentImage) {
        setPreview(currentImage);
        
        // Determine type based on URL or accept prop context
        const isDocUrl = currentImage.toLowerCase().includes('.pdf') || 
                         currentImage.toLowerCase().includes('.doc') || 
                         currentImage.toLowerCase().includes('.docx');
                         
        const isDocContext = !accept.includes('image');

        if (isDocUrl || isDocContext) {
            setFileType('document');
        } else {
            setFileType('image');
        }
    }
  }, [currentImage, accept]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setFileName(file.name);
      
      if (file.type.startsWith('image/')) {
          const objectUrl = URL.createObjectURL(file);
          setPreview(objectUrl);
          setFileType('image');
      } else {
          setPreview(null);
          setFileType('document');
      }
      onImageSelected(file);
    }
  };

  const triggerClick = () => {
    if (!disabled && inputRef.current) {
      inputRef.current.click();
    }
  };

  return (
    <div className="w-full">
      <input
        type="file"
        ref={inputRef}
        accept={accept}
        onChange={handleFileChange}
        className="hidden"
        disabled={disabled}
      />
      
      {preview && fileType === 'image' ? (
        <div className="relative w-full h-64 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 shadow-sm group bg-slate-100 dark:bg-slate-800">
          <img 
            src={preview} 
            alt="Preview" 
            className="w-full h-full object-cover"
          />
          {!disabled && (
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
              <button 
                onClick={triggerClick}
                className="bg-white/90 text-slate-900 px-4 py-2 rounded-full font-medium flex items-center gap-2 hover:bg-white"
              >
                <Camera size={18} /> Retake Photo
              </button>
            </div>
          )}
          {disabled && (
             <div className="absolute top-2 right-2 bg-black/50 text-white text-xs px-2 py-1 rounded backdrop-blur-md">
                Submitted
             </div>
          )}
        </div>
      ) : (preview || fileType === 'document') && (currentImage || fileName) ? (
        <div className="relative w-full h-64 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 shadow-sm group bg-slate-100 dark:bg-slate-800 flex flex-col items-center justify-center p-6">
            <div className="p-4 bg-white dark:bg-slate-700 rounded-full shadow-sm mb-3">
               <FileText size={32} className="text-um-blue dark:text-blue-400" />
            </div>
            <p className="font-semibold text-slate-900 dark:text-white text-center break-all px-4 text-sm">
                {fileName || "Document Uploaded"}
            </p>
            {currentImage && !fileName && (
                <a href={currentImage} target="_blank" rel="noreferrer" className="text-xs text-blue-600 dark:text-blue-400 hover:underline mt-2">
                    View Document
                </a>
            )}
            {!disabled && (
                <button 
                  onClick={triggerClick}
                  className="mt-4 bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-slate-700 dark:text-slate-200 px-4 py-2 rounded-full font-medium flex items-center gap-2 hover:bg-slate-50 dark:hover:bg-slate-600 shadow-sm text-sm"
                >
                  <Upload size={16} /> Replace
                </button>
            )}
            {disabled && (
                <div className="absolute top-2 right-2 bg-black/50 text-white text-xs px-2 py-1 rounded backdrop-blur-md">
                    Submitted
                </div>
            )}
        </div>
      ) : (
        <div 
          onClick={triggerClick}
          className={`
            w-full h-64 border-2 border-dashed rounded-xl flex flex-col items-center justify-center gap-3 transition-colors cursor-pointer
            ${disabled ? 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 cursor-not-allowed opacity-60' : 'bg-slate-50 dark:bg-slate-800 border-slate-300 dark:border-slate-600 hover:bg-blue-50 dark:hover:bg-slate-700 hover:border-um-blue dark:hover:border-blue-500'}
          `}
        >
          <div className="p-4 bg-white dark:bg-slate-700 rounded-full shadow-sm text-um-blue dark:text-blue-400">
            {accept.includes('image') ? <Camera size={32} /> : <FileText size={32} />}
          </div>
          <div className="text-center">
            <p className="font-semibold text-slate-700 dark:text-slate-300">{label}</p>
            <p className="text-sm text-slate-500 dark:text-slate-500 mt-1">{description}</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default FileUpload;