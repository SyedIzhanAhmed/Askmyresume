import React, { useState, useRef } from 'react';
import { Upload, FileText, ArrowRight, FileType, X, ChevronLeft, MousePointer2, CheckCircle2 } from 'lucide-react';

interface ResumeInputProps {
  onSubmit: (resumePayload: string | { data: string; mimeType: string }) => void;
  onBack: () => void;
}

const ResumeInput: React.FC<ResumeInputProps> = ({ onSubmit, onBack }) => {
  const [resumeText, setResumeText] = useState('');
  const [resumeFile, setResumeFile] = useState<{ data: string; mimeType: string; name: string } | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    processFile(file);
  };

  const processFile = (file?: File) => {
      if (!file) return;

      if (file.type === 'application/pdf') {
        const reader = new FileReader();
        reader.onloadend = () => {
          const base64String = (reader.result as string).split(',')[1];
          setResumeFile({ data: base64String, mimeType: 'application/pdf', name: file.name });
        };
        reader.readAsDataURL(file);
      } else {
        const reader = new FileReader();
        reader.onload = (event) => {
          const text = event.target?.result as string;
          setResumeText(text);
          setResumeFile(null);
          if (fileInputRef.current) fileInputRef.current.value = ''; 
        };
        reader.readAsText(file);
      }
  }

  const clearFile = () => {
    setResumeFile(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const resumePayload = resumeFile 
      ? { data: resumeFile.data, mimeType: resumeFile.mimeType } 
      : resumeText;
    
    if (resumeFile || resumeText.trim()) {
      onSubmit(resumePayload);
    }
  };

  return (
    <div className="max-w-3xl mx-auto p-6 animate-in slide-in-from-bottom-4 duration-500">
      <button 
        onClick={onBack}
        className="flex items-center gap-2 text-slate-500 hover:text-indigo-600 mb-6 transition-colors group"
      >
        <ChevronLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
        Back to Dashboard
      </button>

      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-slate-900 mb-2">Let's get to know you</h2>
        <p className="text-slate-500 max-w-lg mx-auto">
          We'll analyze your resume to generate custom questions that match your experience level.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        
        {/* File Upload Area */}
        <div className="bg-white p-1 rounded-2xl shadow-lg border border-slate-100">
            <div 
                className={`
                    relative border-2 border-dashed rounded-xl transition-all duration-200 p-8 flex flex-col items-center justify-center min-h-[300px]
                    ${isDragging ? 'border-indigo-500 bg-indigo-50 scale-[0.99]' : 'border-slate-300 hover:border-indigo-400 hover:bg-slate-50'}
                `}
                onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => {
                    e.preventDefault();
                    setIsDragging(false);
                    processFile(e.dataTransfer.files[0]);
                }}
            >
                
                {resumeFile ? (
                    <div className="w-full animate-in zoom-in duration-300">
                        <div className="flex flex-col items-center justify-center p-6">
                            <div className="w-20 h-20 bg-indigo-100 rounded-full flex items-center justify-center mb-4 shadow-inner">
                                <FileType className="w-10 h-10 text-indigo-600" />
                            </div>
                            <p className="font-bold text-slate-800 text-lg text-center mb-1 break-all">{resumeFile.name}</p>
                            <div className="flex items-center gap-2 text-sm text-green-600 mb-6 bg-green-50 px-3 py-1 rounded-full font-medium">
                                <CheckCircle2 className="w-4 h-4" />
                                Successfully Loaded
                            </div>
                            <button 
                                type="button"
                                onClick={clearFile}
                                className="flex items-center gap-2 px-4 py-2 bg-white border border-red-200 text-red-600 hover:bg-red-50 rounded-lg text-sm font-bold transition-colors shadow-sm"
                            >
                                <X className="w-4 h-4" />
                                Remove & Upload Different
                            </button>
                        </div>
                    </div>
                ) : (
                    !resumeText ? (
                        <div className="text-center space-y-4">
                            <div className="w-20 h-20 bg-indigo-50 rounded-full flex items-center justify-center mx-auto text-indigo-500 mb-2">
                                <Upload className="w-8 h-8" />
                            </div>
                            <div>
                                <h3 className="text-lg font-bold text-slate-900">Upload your Resume</h3>
                                <p className="text-slate-500 text-sm mt-1">Drag & drop PDF or TXT here</p>
                            </div>
                            <div className="flex items-center gap-3 justify-center w-full opacity-50">
                                <div className="h-[1px] bg-slate-300 w-12"></div>
                                <span className="text-xs uppercase font-bold">OR</span>
                                <div className="h-[1px] bg-slate-300 w-12"></div>
                            </div>
                            <button
                                type="button"
                                onClick={() => fileInputRef.current?.click()}
                                className="px-6 py-2.5 bg-slate-900 text-white rounded-lg font-medium hover:bg-slate-800 transition-transform active:scale-95 shadow-lg"
                            >
                                Browse Files
                            </button>
                            <p className="text-xs text-slate-400 pt-4">
                                You can also paste text below if you don't have a file.
                            </p>
                        </div>
                    ) : null
                )}

                <input 
                    type="file" 
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    className="hidden"
                    accept=".pdf,.txt,.md"
                />

                {/* Text Area Fallback (Always visible if text exists, or if file is empty) */}
                {(!resumeFile) && (
                   <div className={`w-full transition-all ${resumeText ? 'flex-1 h-full' : 'h-0 overflow-hidden hover:h-auto'}`}>
                      {resumeText && (
                          <div className="flex justify-end mb-2">
                             <button onClick={() => setResumeText('')} className="text-xs text-red-500 font-bold hover:underline">Clear Text</button>
                          </div>
                      )}
                      <textarea
                        className={`w-full p-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none transition-all text-sm ${!resumeText ? 'mt-8 h-24 placeholder:text-center' : 'h-64'}`}
                        placeholder="Or paste raw resume text here..."
                        value={resumeText}
                        onChange={(e) => setResumeText(e.target.value)}
                      />
                   </div>
                )}
            </div>
        </div>

        {/* Action Button */}
        <div className="flex justify-center mt-6">
          <button
            type="submit"
            disabled={!resumeText && !resumeFile}
            className={`
              flex items-center gap-3 px-10 py-4 rounded-full font-bold text-white text-lg transition-all shadow-xl
              ${(!resumeText && !resumeFile)
                ? 'bg-slate-200 text-slate-400 cursor-not-allowed shadow-none' 
                : 'bg-gradient-to-r from-indigo-600 to-violet-600 hover:scale-105 hover:shadow-indigo-500/40 active:scale-95'}
            `}
          >
            Continue
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </form>
    </div>
  );
};

export default ResumeInput;