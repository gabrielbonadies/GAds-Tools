import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { FileDropZone } from './components/FileDropZone';
import { generateAudit, readFileContent } from './services/geminiService';
import { AuditData, FileState, GenerationState } from './types';

const App: React.FC = () => {
  const [clientName, setClientName] = useState('');
  const [additionalInfo, setAdditionalInfo] = useState('');
  const [files, setFiles] = useState<FileState[]>([]);

  const [generationState, setGenerationState] = useState<GenerationState>({
    isLoading: false,
    result: null,
    error: null,
  });

  const handleFilesAdded = async (newFiles: File[]) => {
    // Process newly added files
    const newFileStates: FileState[] = [];
    
    for (const file of newFiles) {
      // Avoid duplicates based on name + size
      if (files.some(f => f.file.name === file.name && f.file.size === file.size)) {
        continue;
      }

      try {
        const content = await readFileContent(file);
        newFileStates.push({
          id: Math.random().toString(36).substr(2, 9),
          file,
          content
        });
      } catch (e) {
        console.error(`Error reading file ${file.name}`, e);
        // Optionally show a notification
      }
    }

    if (newFileStates.length > 0) {
      setFiles(prev => [...prev, ...newFileStates]);
    }
  };

  const handleFileRemove = (id: string) => {
    setFiles(prev => prev.filter(f => f.id !== id));
  };

  const handleSubmit = async () => {
    if (!clientName.trim()) {
      alert("Please enter a Client Name.");
      return;
    }
    
    if (files.length === 0) {
      alert("Please upload at least one report file.");
      return;
    }

    setGenerationState({ isLoading: true, result: null, error: null });

    try {
      const auditData: AuditData = {
        clientName,
        additionalInfo,
        files
      };
      
      const result = await generateAudit(auditData);
      setGenerationState({ isLoading: false, result, error: null });
    } catch (error: any) {
      setGenerationState({ 
        isLoading: false, 
        result: null, 
        error: error.message || "An unexpected error occurred." 
      });
    }
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row font-sans text-slate-900 bg-slate-50">
      {/* Left Panel: Input Form */}
      <div className="w-full md:w-[480px] lg:w-[520px] bg-white shadow-[4px_0_24px_rgba(0,0,0,0.02)] flex-shrink-0 border-r border-slate-200 overflow-y-auto h-screen relative z-20 flex flex-col">
        
        {/* Top Accent Line */}
        <div className="h-1.5 w-full bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 flex-shrink-0"></div>

        <div className="p-8 md:p-10 flex-grow flex flex-col">
          
          {/* Header & Logo Section */}
          <div className="mb-8">
            <div className="flex items-center gap-4 mb-3">
              {/* Logo Area: Tries to load /logo.png, falls back to SVG if not found */}
              <div className="relative">
                <img 
                  src="/logo.png" 
                  alt="Company Logo" 
                  className="h-12 w-auto object-contain"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                    e.currentTarget.parentElement?.querySelector('.fallback-logo')?.classList.remove('hidden');
                  }} 
                />
                {/* Fallback Logo */}
                <div className="fallback-logo hidden w-12 h-12 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-700 flex items-center justify-center shadow-lg shadow-blue-500/30 text-white">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-7 h-7">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
                  </svg>
                </div>
              </div>
              
              <div>
                <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight leading-none">
                  GAds Audit <span className="text-blue-600">1.0</span>
                </h1>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Forensic Analysis Tool</p>
              </div>
            </div>
            <p className="text-slate-500 text-sm leading-relaxed max-w-sm">
              Upload campaign data to initialize a forensic deep-dive analysis and identify growth levers.
            </p>
          </div>

          <div className="space-y-6 flex-grow">
            {/* Client Info */}
            <div className="group">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 block group-focus-within:text-blue-600 transition-colors">Client Identification</label>
              <input 
                type="text" 
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                placeholder="e.g. Acme Corporation"
                className="w-full px-4 py-3 bg-slate-50 border-2 border-slate-100 rounded-xl text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all font-medium"
              />
            </div>

            {/* Additional Info */}
            <div className="group">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 block group-focus-within:text-blue-600 transition-colors">Audit Context & Goals</label>
              <textarea 
                value={additionalInfo}
                onChange={(e) => setAdditionalInfo(e.target.value)}
                placeholder="Describe specific KPIs, current pain points, or focus areas for the audit..."
                className="w-full px-4 py-3 bg-slate-50 border-2 border-slate-100 rounded-xl text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all h-28 resize-none font-medium leading-relaxed"
              />
            </div>

            {/* Files Drop Zone */}
            <div>
               <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 block">Data Source Files</label>
              <FileDropZone 
                files={files}
                onFilesAdded={handleFilesAdded}
                onFileRemove={handleFileRemove}
              />
            </div>

            {/* Action Button */}
            <div className="pt-2">
              <button
                onClick={handleSubmit}
                disabled={generationState.isLoading}
                className={`
                  w-full py-4 rounded-xl font-bold text-lg shadow-xl shadow-blue-500/20 transform transition-all duration-200 border border-transparent
                  ${generationState.isLoading 
                    ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed shadow-none' 
                    : 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 hover:shadow-2xl hover:shadow-blue-600/30 hover:-translate-y-0.5 active:translate-y-0'
                  }
                `}
              >
                {generationState.isLoading ? (
                  <span className="flex items-center justify-center gap-3">
                    <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Processing Forensic Data...
                  </span>
                ) : (
                  <span className="flex items-center justify-center gap-2">
                    Execute Audit
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-5 h-5">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                    </svg>
                  </span>
                )}
              </button>
            </div>
            
            {/* Credits Footer */}
            <div className="mt-auto pt-6 border-t border-slate-100">
              <div className="flex flex-col gap-1.5">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-semibold text-slate-400 uppercase tracking-wider">AI Model</span>
                  <span className="font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded">Cirice</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="font-semibold text-slate-400 uppercase tracking-wider">Prompt Engineering</span>
                  <span className="font-bold text-slate-700">Gabriel Bonadies</span>
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>

      {/* Right Panel: Results */}
      <div className="flex-1 bg-slate-50 overflow-hidden h-screen flex flex-col relative">
        <header className="bg-white border-b border-slate-200 px-6 py-4 flex-shrink-0 flex justify-between items-center shadow-sm z-10">
          <h2 className="font-bold text-slate-800 text-lg">Audit Report</h2>
          {clientName && <span className="text-xs font-bold px-3 py-1.5 bg-blue-50 text-blue-700 rounded-lg uppercase tracking-wide">{clientName}</span>}
        </header>

        <div className="flex-1 overflow-y-auto p-6 md:p-10 report-scroll relative">
          {generationState.error && (
            <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-md shadow-sm">
              <div className="flex">
                <div className="flex-shrink-0">
                  <svg className="h-5 w-5 text-red-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="ml-3">
                  <p className="text-sm text-red-700 font-medium">{generationState.error}</p>
                </div>
              </div>
            </div>
          )}

          {!generationState.result && !generationState.isLoading && !generationState.error && (
            <div className="h-full flex flex-col items-center justify-center text-slate-400 opacity-60">
              <div className="w-24 h-24 bg-slate-100 rounded-full flex items-center justify-center mb-6">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-12 h-12 text-slate-300">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
                </svg>
              </div>
              <p className="text-xl font-semibold text-slate-600">Ready to analyze</p>
              <p className="text-sm text-slate-400 mt-2">Upload your data files to the left to begin.</p>
            </div>
          )}

          {generationState.isLoading && (
             <div className="h-full flex flex-col items-center justify-center text-slate-500 animate-pulse">
               <div className="w-16 h-16 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mb-4"></div>
               <p className="text-lg font-medium">Processing CSV data...</p>
               <p className="text-sm">This may take a minute depending on file size.</p>
             </div>
          )}

          {generationState.result && (
            <div className="prose prose-slate max-w-none bg-white p-10 rounded-xl shadow-sm border border-slate-100">
               <ReactMarkdown>
                 {generationState.result}
               </ReactMarkdown>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default App;