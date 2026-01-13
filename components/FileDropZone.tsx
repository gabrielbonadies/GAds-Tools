import React, { useCallback, useState, useRef } from 'react';
import { FileState } from '../types';

interface FileDropZoneProps {
  files: FileState[];
  onFilesAdded: (newFiles: File[]) => void;
  onFileRemove: (id: string) => void;
}

export const FileDropZone: React.FC<FileDropZoneProps> = ({
  files,
  onFilesAdded,
  onFileRemove
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDragEnter = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const droppedFiles = Array.from(e.dataTransfer.files);
      onFilesAdded(droppedFiles);
    }
  }, [onFilesAdded]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const selectedFiles = Array.from(e.target.files);
      onFilesAdded(selectedFiles);
    }
  };

  const handleZoneClick = () => {
    inputRef.current?.click();
  };

  return (
    <div className="space-y-4">
      {/* Drop Zone */}
      <div
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        onClick={handleZoneClick}
        className={`
          relative border-2 border-dashed rounded-xl p-6 transition-all duration-300 cursor-pointer flex flex-col items-center justify-center text-center min-h-[140px] group
          ${isDragging 
            ? 'border-blue-500 bg-blue-50/50 scale-[1.02] shadow-lg' 
            : 'border-slate-200 bg-slate-50 hover:bg-white hover:border-blue-400/50 hover:shadow-md'
          }
        `}
      >
        <input
          ref={inputRef}
          type="file"
          multiple
          accept=".csv,.txt"
          onChange={handleInputChange}
          className="hidden"
        />
        
        <div className={`p-4 rounded-2xl mb-3 transition-colors duration-300 ${isDragging ? 'bg-blue-100 text-blue-600' : 'bg-white text-slate-400 shadow-sm group-hover:text-blue-500 group-hover:scale-110'}`}>
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-8 h-8">
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
          </svg>
        </div>
        
        <h3 className="text-sm font-semibold text-slate-900 group-hover:text-blue-700 transition-colors">
          {isDragging ? 'Drop files now' : 'Click or drag reports here'}
        </h3>
        <p className="text-xs text-slate-500 mt-1 max-w-xs font-medium">
          Supports .csv & .txt files
        </p>
      </div>

      {/* File List */}
      {files.length > 0 && (
        <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100 shadow-sm max-h-[240px] overflow-y-auto">
          {files.map((fileState) => (
            <div key={fileState.id} className="flex items-center justify-between p-3 hover:bg-slate-50 transition-colors group">
              <div className="flex items-center gap-3 overflow-hidden">
                <div className="w-8 h-8 rounded-lg bg-emerald-50 border border-emerald-100 flex items-center justify-center flex-shrink-0 text-emerald-600">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
                    <path fillRule="evenodd" d="M4.5 2A1.5 1.5 0 003 3.5v13A1.5 1.5 0 004.5 18h11a1.5 1.5 0 001.5-1.5V7.621a1.5 1.5 0 00-.44-1.06l-4.12-4.122A1.5 1.5 0 0011.378 2H4.5zm2.25 8.5a.75.75 0 000 1.5h6.5a.75.75 0 000-1.5h-6.5zm0 3a.75.75 0 000 1.5h6.5a.75.75 0 000-1.5h-6.5z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-700 truncate group-hover:text-blue-700 transition-colors">{fileState.file.name}</p>
                  <p className="text-[10px] uppercase font-bold text-slate-400">{(fileState.file.size / 1024).toFixed(1)} KB</p>
                </div>
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onFileRemove(fileState.id);
                }}
                className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
                title="Remove file"
              >
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
                  <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z" />
                </svg>
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};