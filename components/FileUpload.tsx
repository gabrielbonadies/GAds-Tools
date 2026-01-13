import React, { useRef } from 'react';

interface FileUploadProps {
  label: string;
  description: string;
  accept?: string;
  file: File | null;
  onFileSelect: (file: File) => void;
  onClear: () => void;
  required?: boolean;
}

export const FileUpload: React.FC<FileUploadProps> = ({
  label,
  description,
  accept = ".csv,.txt",
  file,
  onFileSelect,
  onClear,
  required = false
}) => {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleContainerClick = () => {
    if (!file) {
      inputRef.current?.click();
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onFileSelect(e.target.files[0]);
    }
  };

  return (
    <div className="flex flex-col gap-2">
      <div className="flex justify-between items-center">
        <label className="text-sm font-medium text-slate-700">
          {label} {required && <span className="text-red-500">*</span>}
        </label>
      </div>
      
      <div
        onClick={handleContainerClick}
        className={`
          relative border-2 border-dashed rounded-lg p-4 transition-all duration-200 flex items-center justify-center text-center min-h-[80px] cursor-pointer
          ${file 
            ? 'border-emerald-500 bg-emerald-50' 
            : 'border-slate-300 hover:border-blue-400 hover:bg-slate-50'
          }
        `}
      >
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          onChange={handleChange}
          className="hidden"
        />

        {file ? (
          <div className="flex items-center justify-between w-full px-2">
            <div className="flex items-center gap-2 overflow-hidden">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-emerald-600 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span className="text-sm text-emerald-900 font-medium truncate">{file.name}</span>
            </div>
            <button 
              onClick={(e) => {
                e.stopPropagation();
                onClear();
                if(inputRef.current) inputRef.current.value = '';
              }}
              className="text-slate-400 hover:text-red-500 p-1 rounded-full hover:bg-white transition-colors"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-1 items-center">
             <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
              </svg>
            <span className="text-xs text-slate-500">{description}</span>
          </div>
        )}
      </div>
    </div>
  );
};
