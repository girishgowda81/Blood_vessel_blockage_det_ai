import React, { useCallback, useState } from 'react';
import { UploadCloud, FileImage, X, Image as ImageIcon } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function ImageUpload({ onFilesSelect, selectedFiles }) {
  const [isDragging, setIsDragging] = useState(false);

  // Simplified drag & drop without external libraries
  const onDragOver = useCallback((e) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const onDragLeave = useCallback((e) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const onDrop = useCallback((e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFiles(Array.from(e.dataTransfer.files));
    }
  }, []);

  const handleFileInput = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      handleFiles(Array.from(e.target.files));
    }
  };

  const handleFiles = (newFiles) => {
    // Append to existing
    const allFiles = [...(selectedFiles || []), ...newFiles];
    if (onFilesSelect) onFilesSelect(allFiles);
  };

  const removeFile = (indexToRemove) => {
    const updated = selectedFiles.filter((_, idx) => idx !== indexToRemove);
    if (onFilesSelect) onFilesSelect(updated);
  };

  return (
    <div className="w-full">
      <div 
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onDrop={onDrop}
        className={`relative w-full p-8 md:p-12 border-2 border-dashed rounded-3xl flex flex-col items-center justify-center transition-all duration-300 ${
          isDragging 
            ? 'border-primary bg-primary/10 scale-[1.02]' 
            : 'border-white/20 bg-surface hover:border-white/40 hover:bg-surface/80'
        }`}
      >
        <div className="w-20 h-20 rounded-full bg-primary/20 flex items-center justify-center mb-6 shadow-[0_0_30px_rgba(59,130,246,0.2)]">
          <UploadCloud className="text-primary w-10 h-10" />
        </div>
        
        <h3 className="text-xl font-semibold mb-2 text-white">Upload Ultrasound Scans</h3>
        <p className="text-textMuted text-center mb-8 max-w-sm">
          Drag and drop your hybrid ultrasound or photoacoustic scans here, or click to browse files.
        </p>

        <label className="btn-primary cursor-pointer inline-flex items-center gap-2">
          <ImageIcon size={20} /> Browse Files
          <input 
            type="file" 
            className="hidden" 
            accept="image/*" 
            multiple
            onChange={handleFileInput}
          />
        </label>
      </div>

      {/* Previews */}
      {selectedFiles && selectedFiles.length > 0 && (
        <div className="mt-8">
          <h4 className="text-sm font-medium text-textMuted mb-4 uppercase tracking-wider">Selected Scans ({selectedFiles.length})</h4>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            <AnimatePresence>
              {selectedFiles.map((file, idx) => (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.5 }}
                  key={idx} 
                  className="relative group aspect-square rounded-2xl overflow-hidden glass-panel flex flex-col items-center justify-center border-white/10"
                >
                  <img 
                    src={URL.createObjectURL(file)} 
                    alt="preview" 
                    className="absolute inset-0 w-full h-full object-cover opacity-60 group-hover:opacity-100 transition-opacity duration-300" 
                  />
                  <button 
                    onClick={() => removeFile(idx)}
                    className="absolute top-2 right-2 bg-black/60 hover:bg-danger text-white p-1.5 rounded-full z-10 transition-colors"
                  >
                    <X size={14} />
                  </button>
                  <div className="absolute bottom-0 left-0 w-full bg-gradient-to-t from-black/80 to-transparent p-3 truncate text-xs text-white">
                    {file.name}
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>
      )}
    </div>
  );
}
