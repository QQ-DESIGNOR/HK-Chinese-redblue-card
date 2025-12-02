import React, { useCallback, useState } from 'react';
import { Upload, FileText, ImageIcon, Loader2, Files } from 'lucide-react';

interface FileUploadProps {
  onFileSelect: (files: File[]) => void;
  isProcessing: boolean;
}

export const FileUpload: React.FC<FileUploadProps> = ({ onFileSelect, isProcessing }) => {
  const [isDragging, setIsDragging] = useState(false);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onFileSelect(Array.from(e.dataTransfer.files));
    }
  }, [onFileSelect]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onFileSelect(Array.from(e.target.files));
    }
  };

  return (
    <div 
      className={`w-full max-w-2xl mx-auto h-80 rounded-3xl border-4 border-dashed transition-all duration-300 flex flex-col items-center justify-center p-8 cursor-pointer group
        ${isDragging 
          ? 'border-red-400 bg-red-50 scale-[1.01]' 
          : 'border-slate-200 bg-white hover:border-red-200 hover:bg-slate-50'
        }
        ${isProcessing ? 'opacity-75 pointer-events-none cursor-wait' : ''}
      `}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={() => document.getElementById('fileInput')?.click()}
    >
      <input 
        type="file" 
        id="fileInput" 
        className="hidden" 
        multiple
        accept="image/*,application/pdf"
        onChange={handleInputChange}
        disabled={isProcessing}
      />
      
      {isProcessing ? (
        <div className="text-center space-y-4">
          <Loader2 className="w-16 h-16 text-red-500 animate-spin mx-auto" />
          <div className="space-y-1">
            <h3 className="text-xl font-bold text-slate-700 font-serif-tc">正在提取文字...</h3>
            <p className="text-slate-500">Analyzing content from your files</p>
          </div>
        </div>
      ) : (
        <div className="text-center space-y-6">
          <div className="relative w-20 h-20 mx-auto">
            <div className="absolute inset-0 bg-red-100 rounded-full animate-pulse opacity-50"></div>
            <div className="relative flex items-center justify-center w-full h-full bg-white rounded-full shadow-sm border border-red-100">
               <Upload className="w-8 h-8 text-red-500 group-hover:scale-110 transition-transform" />
            </div>
            {/* Badge for multiple files */}
            <div className="absolute -right-2 -bottom-2 bg-blue-500 text-white p-1.5 rounded-full border-2 border-white">
              <Files className="w-4 h-4" />
            </div>
          </div>
          
          <div className="space-y-2">
            <h3 className="text-2xl font-bold text-slate-800 font-serif-tc">上傳圖片或 PDF</h3>
            <p className="text-slate-500 font-medium">支持多張圖片或多個文件同時上傳</p>
          </div>

          <div className="flex gap-4 justify-center text-xs text-slate-400 font-mono uppercase tracking-wide">
            <span className="flex items-center gap-1"><ImageIcon className="w-3 h-3" /> Multiple JPG/PNG</span>
            <span className="flex items-center gap-1"><FileText className="w-3 h-3" /> PDF Documents</span>
          </div>
        </div>
      )}
    </div>
  );
};