import React, { useState, useCallback, useRef } from 'react';
import { UploadCloud, X, Image as ImageIcon } from 'lucide-react';

const ImageUploadZone = ({ onImageSelect }) => {
  const [dragActive, setDragActive] = useState(false);
  const [previewUrl, setPreviewUrl] = useState(null);
  const inputRef = useRef(null);

  const handleFile = useCallback((file) => {
    if (!file.type.startsWith('image/')) return;
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    if (onImageSelect) onImageSelect(file);
  }, [onImageSelect]);

  const handleDrag = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  }, [handleFile]);

  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const removeImage = (e) => {
    e.stopPropagation();
    setPreviewUrl(null);
    if (inputRef.current) {
      inputRef.current.value = '';
    }
    if (onImageSelect) onImageSelect(null);
  };

  return (
    <div className="w-full">
      <div 
        className={`relative w-full h-80 rounded-2xl border-2 border-dashed transition-all duration-300 flex flex-col items-center justify-center overflow-hidden cursor-pointer group ${
          dragActive 
            ? 'border-orange-500 bg-orange-500/10 scale-[1.02]' 
            : previewUrl 
              ? 'border-gray-600 bg-gray-800/50' 
              : 'border-gray-600 hover:border-orange-500/50 hover:bg-gray-800/80 bg-gray-800/30'
        }`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={() => !previewUrl && inputRef.current?.click()}
      >
        <input 
          ref={inputRef}
          type="file" 
          accept="image/*" 
          onChange={handleChange} 
          className="hidden" 
        />

        {previewUrl ? (
          <div className="relative w-full h-full group">
            <img 
              src={previewUrl} 
              alt="Preview" 
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gray-900/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center backdrop-blur-[2px]">
              <button 
                onClick={removeImage}
                className="bg-red-500 hover:bg-red-600 text-white p-3 rounded-full shadow-lg transform transition-transform hover:scale-110"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center p-6 text-center transform transition-transform duration-300 group-hover:-translate-y-2">
            <div className={`p-4 rounded-full mb-4 transition-colors duration-300 ${
              dragActive ? 'bg-orange-500/20 text-orange-400' : 'bg-gray-700/50 text-gray-400 group-hover:bg-orange-500/10 group-hover:text-orange-400'
            }`}>
              <UploadCloud className="w-10 h-10" />
            </div>
            <h3 className="text-xl font-semibold text-gray-100 mb-2">
              {dragActive ? 'Drop image here' : 'Drag & Drop your image'}
            </h3>
            <p className="text-gray-400 text-sm max-w-sm mb-6">
              Supported formats: JPG, PNG, GIF. Maximum file size: 5MB.
            </p>
            <div className="flex items-center space-x-2 text-orange-500 bg-orange-500/10 px-4 py-2 rounded-lg font-medium transition-colors hover:bg-orange-500/20">
              <ImageIcon className="w-4 h-4" />
              <span>Browse Files</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ImageUploadZone;
