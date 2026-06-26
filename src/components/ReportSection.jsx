import React, { useState } from 'react';
import ImageUploadZone from './ImageUploadZone';
import ScanningOverlay from './ScanningOverlay';
import { MapPin, Calendar, Type, AlignLeft, CheckCircle } from 'lucide-react';

const ReportSection = ({ type }) => {
  const isLost = type === 'lost';
  const title = isLost ? 'Report Lost Item' : 'Report Found Item';
  const subtitle = isLost 
    ? 'Provide details about the item you lost to help our AI match it.' 
    : 'Help someone find their belongings by providing details about what you found.';

  const [image, setImage] = useState(null);
  const [itemName, setItemName] = useState('');
  const [date, setDate] = useState('');
  const [location, setLocation] = useState('');
  const [additionalDesc, setAdditionalDesc] = useState('');
  
  const [isScanning, setIsScanning] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState('');

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!image) {
      setError('Please upload an image for the AI to process.');
      return;
    }
    setError('');
    setIsScanning(true);

    const fullDescription = additionalDesc ? `${itemName} - ${additionalDesc}` : itemName;

    const formData = new FormData();
    formData.append('image', image);
    formData.append('description', fullDescription);
    formData.append('location', location);
    formData.append('report_type', type);

    try {
      const res = await fetch('http://localhost:8000/upload', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (res.ok) {
        setResults(data.top_matches);
      } else {
        setError(data.error || 'An error occurred processing the report.');
      }
    } catch (err) {
      setError('Failed to connect to the server. Make sure the backend is running.');
    } finally {
      setIsScanning(false);
    }
  };

  if (results) {
    return (
      <div className="max-w-4xl mx-auto animation-fade-in">
        <div className="mb-8 text-center">
          <div className="w-16 h-16 bg-green-500/20 text-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="w-8 h-8" />
          </div>
          <h2 className="text-3xl font-bold text-white tracking-tight">{isLost ? 'Lost Item Reported' : 'Found Item Reported'}</h2>
          <p className="text-gray-400 mt-2">Here are the top potential matches from our AI system.</p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {results.map((match, idx) => (
            <div key={idx} className="bg-gray-800/40 border border-gray-700/50 rounded-2xl p-5 hover:border-orange-500/50 transition-colors">
              <div className="flex justify-between items-start mb-3">
                <span className="bg-orange-500/20 text-orange-400 text-xs font-bold px-2 py-1 rounded-md">
                  {(match.similarity_score * 100).toFixed(0)}% Match
                </span>
                <span className="text-xs text-gray-500">ID: {match.item.id}</span>
              </div>
              <h3 className="text-lg font-medium text-white mb-1 capitalize">{match.item.description}</h3>
              <p className="text-sm text-gray-400 flex items-center mt-3">
                <MapPin className="w-3.5 h-3.5 mr-1.5" />
                {match.item.location}
              </p>
            </div>
          ))}
        </div>
        
        <div className="mt-8 flex justify-center">
          <button 
            onClick={() => {
              setResults(null);
              setImage(null);
              setItemName('');
              setDate('');
              setLocation('');
              setAdditionalDesc('');
            }}
            className="text-orange-500 hover:text-orange-400 font-medium px-6 py-2 rounded-lg hover:bg-orange-500/10 transition-colors"
          >
            Submit another report
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto animation-fade-in relative">
      {isScanning && <ScanningOverlay imageFile={image} />}

      <div className="mb-8">
        <h2 className="text-3xl font-bold text-white tracking-tight">{title}</h2>
        <p className="text-gray-400 mt-2">{subtitle}</p>
      </div>

      <div className="bg-gray-800/40 backdrop-blur-md border border-gray-700/50 rounded-2xl p-6 shadow-xl">
        {error && (
          <div className="mb-6 p-4 bg-red-500/10 border border-red-500/50 text-red-500 rounded-xl text-sm font-medium">
            {error}
          </div>
        )}
        
        <form className="space-y-6" onSubmit={handleUpload}>
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-300 ml-1">Upload Image (Highly Recommended for AI Matching)</label>
            <ImageUploadZone onImageSelect={setImage} />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-300 ml-1">Item Name</label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-500 group-focus-within:text-orange-500 transition-colors">
                  <Type className="w-5 h-5" />
                </div>
                <input 
                  type="text" 
                  value={itemName}
                  onChange={(e) => setItemName(e.target.value)}
                  placeholder="e.g. Black Leather Wallet" 
                  className="w-full bg-gray-900/50 border border-gray-700/50 rounded-xl pl-12 pr-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-orange-500/50 focus:ring-1 focus:ring-orange-500/50 transition-all shadow-inner"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-300 ml-1">Date {isLost ? 'Lost' : 'Found'}</label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-500 group-focus-within:text-orange-500 transition-colors">
                  <Calendar className="w-5 h-5" />
                </div>
                <input 
                  type="date" 
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full bg-gray-900/50 border border-gray-700/50 rounded-xl pl-12 pr-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-orange-500/50 focus:ring-1 focus:ring-orange-500/50 transition-all shadow-inner"
                />
              </div>
            </div>

            <div className="space-y-2 md:col-span-2">
              <label className="text-sm font-medium text-gray-300 ml-1">Location</label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-500 group-focus-within:text-orange-500 transition-colors">
                  <MapPin className="w-5 h-5" />
                </div>
                <input 
                  type="text" 
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g. Main Library, 2nd Floor" 
                  className="w-full bg-gray-900/50 border border-gray-700/50 rounded-xl pl-12 pr-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-orange-500/50 focus:ring-1 focus:ring-orange-500/50 transition-all shadow-inner"
                />
              </div>
            </div>

            <div className="space-y-2 md:col-span-2">
              <label className="text-sm font-medium text-gray-300 ml-1">Additional Description</label>
              <div className="relative group">
                <div className="absolute top-3 left-0 pl-4 flex items-start pointer-events-none text-gray-500 group-focus-within:text-orange-500 transition-colors">
                  <AlignLeft className="w-5 h-5" />
                </div>
                <textarea 
                  rows="4"
                  value={additionalDesc}
                  onChange={(e) => setAdditionalDesc(e.target.value)}
                  placeholder="Any distinct features, brand, marks..." 
                  className="w-full bg-gray-900/50 border border-gray-700/50 rounded-xl pl-12 pr-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-orange-500/50 focus:ring-1 focus:ring-orange-500/50 transition-all shadow-inner resize-none"
                ></textarea>
              </div>
            </div>
          </div>

          <div className="pt-6 flex justify-end">
            <button 
              type="submit" 
              disabled={isScanning}
              className={`bg-gradient-to-r from-orange-600 to-orange-500 hover:from-orange-500 hover:to-orange-400 text-white font-medium px-8 py-3 rounded-xl shadow-lg shadow-orange-500/20 transform transition-all ${isScanning ? 'opacity-75 cursor-not-allowed' : 'hover:-translate-y-0.5'} focus:outline-none focus:ring-2 focus:ring-orange-500/50 focus:ring-offset-2 focus:ring-offset-gray-900`}
            >
              {isScanning ? 'Processing Match...' : 'Submit Report'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ReportSection;
