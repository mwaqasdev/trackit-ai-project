import React, { useState, useEffect } from 'react';
import { ScanFace, Database, Server, CheckCircle2, Cpu } from 'lucide-react';

const ScanningOverlay = ({ imageFile }) => {
  const [imageUrl, setImageUrl] = useState('');
  const [step, setStep] = useState(0);

  const steps = [
    { text: 'Initializing AI models...', icon: Cpu },
    { text: 'Extracting visual features...', icon: ScanFace },
    { text: 'Querying vector database...', icon: Database },
    { text: 'Calculating similarity scores...', icon: Server },
    { text: 'Finalizing matches...', icon: CheckCircle2 }
  ];

  useEffect(() => {
    if (imageFile) {
      const url = URL.createObjectURL(imageFile);
      setImageUrl(url);
      return () => URL.revokeObjectURL(url);
    }
  }, [imageFile]);

  useEffect(() => {
    const interval = setInterval(() => {
      setStep(s => Math.min(s + 1, steps.length - 1));
    }, 600);
    return () => clearInterval(interval);
  }, [steps.length]);

  const CurrentIcon = steps[step].icon;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/80 backdrop-blur-md p-4 animation-fade-in">
      <div className="max-w-sm w-full bg-gray-800/90 border border-gray-700/50 rounded-3xl p-8 shadow-[0_0_50px_rgba(0,0,0,0.5)] flex flex-col items-center">
        
        {/* Image Container with Laser */}
        <div className="relative w-48 h-48 rounded-2xl overflow-hidden mb-8 shadow-[0_0_30px_rgba(249,115,22,0.15)] ring-1 ring-gray-700">
          {imageUrl ? (
            <img src={imageUrl} alt="Scanning target" className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full bg-gray-900 flex items-center justify-center">
              <ScanFace className="w-12 h-12 text-gray-700" />
            </div>
          )}
          
          {/* Scanning Grid overlay */}
          <div className="absolute inset-0 bg-[linear-gradient(rgba(249,115,22,0.2)_1px,transparent_1px),linear-gradient(90deg,rgba(249,115,22,0.2)_1px,transparent_1px)] bg-[size:20px_20px] mix-blend-screen opacity-60"></div>
          
          {/* Laser Line */}
          <div className="absolute top-0 left-0 w-full h-[3px] bg-orange-500 shadow-[0_0_20px_6px_rgba(249,115,22,0.7)] animate-laser"></div>
        </div>

        {/* Text and Icon */}
        <div className="flex flex-col items-center text-center w-full">
          <CurrentIcon className="w-8 h-8 text-orange-500 mb-4 animate-pulse" />
          <h3 className="text-xl font-bold text-white mb-2">AI Processing</h3>
          <p className="text-gray-400 text-sm h-5 transition-all">
            {steps[step].text}
          </p>
          
          {/* Progress Bar */}
          <div className="w-full h-2 bg-gray-700/50 rounded-full mt-6 overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-orange-600 to-orange-400 transition-all duration-500 ease-out"
              style={{ width: `${((step + 1) / steps.length) * 100}%` }}
            ></div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ScanningOverlay;
