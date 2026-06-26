import React, { useState } from 'react';
import { ArrowLeft, MapPin, Calendar, Clock, MessageSquare, AlertCircle, Check, Flag, CheckCircle, X } from 'lucide-react';

const ItemDetail = ({ item, goBack, onMarkFound }) => {
  const [isMessaging, setIsMessaging] = useState(false);
  const [messageSent, setMessageSent] = useState(false);
  const [showTextBox, setShowTextBox] = useState(false);
  const [messageText, setMessageText] = useState('');
  const [isFlagging, setIsFlagging] = useState(false);
  const [flagged, setFlagged] = useState(false);
  const [isMarkingFound, setIsMarkingFound] = useState(false);
  const [markedFound, setMarkedFound] = useState(item.status === 'resolved');
  const [title, ...descParts] = item.description.split(" - ");
  const additionalDesc = descParts.join(" - ");

  const handleMessage = () => {
    setIsMessaging(true);
    setTimeout(() => {
      setIsMessaging(false);
      setMessageSent(true);
      setShowTextBox(false);
    }, 1500);
  };

  const handleFlag = () => {
    setIsFlagging(true);
    setTimeout(() => {
      setIsFlagging(false);
      setFlagged(true);
    }, 1200);
  };

  const handleToggleFound = async () => {
    setIsMarkingFound(true);
    const endpoint = markedFound ? 'unresolve' : 'resolve';
    try {
      const res = await fetch(`http://localhost:8000/items/${item.id}/${endpoint}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' }
      });
      if (res.ok) {
        setMarkedFound(!markedFound);
        // Parent App.jsx isn't fully handling unresolve toggles yet, but local state works
        if (onMarkFound) onMarkFound(item.id, !markedFound);
      }
    } catch (err) {
      console.error(`Failed to toggle item status:`, err);
    } finally {
      setIsMarkingFound(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto animation-fade-in pb-12">
      <button 
        onClick={goBack}
        className="flex items-center text-gray-400 hover:text-white mb-6 transition-colors group"
      >
        <ArrowLeft className="w-5 h-5 mr-2 group-hover:-translate-x-1 transition-transform" />
        Back to Previous
      </button>

      <div className="bg-gray-800/40 border border-gray-700/50 rounded-2xl overflow-hidden shadow-2xl">
        <div className="h-64 sm:h-96 w-full bg-gray-900 relative">
          {item.image_filename ? (
            <img src={`http://localhost:8000/uploads/${item.image_filename}`} className="w-full h-full object-contain bg-black/50" alt={title} />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gray-800">
              <span className="text-gray-500">No Image Available</span>
            </div>
          )}
          <div className="absolute top-6 left-6">
            <span className={`px-4 py-1.5 rounded-full text-sm font-bold uppercase tracking-wider shadow-lg transition-all duration-500 ${
              markedFound
                ? 'bg-green-500 text-white shadow-green-500/40 border border-green-400'
                : item.report_type === 'lost' ? 'bg-red-500 text-white shadow-red-500/40 border border-red-400' : 'bg-green-500 text-white shadow-green-500/40 border border-green-400'
            }`}>
              {markedFound ? 'found' : item.report_type}
            </span>
          </div>
        </div>

        <div className="p-8">
          <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-6">
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-white mb-4 capitalize">{title}</h1>
              
              <div className="flex flex-wrap gap-4 mb-8">
                <div className="flex items-center text-gray-300 bg-gray-900/50 px-3 py-1.5 rounded-lg border border-gray-700/50">
                  <MapPin className="w-4 h-4 mr-2 text-orange-500" />
                  {item.location}
                </div>
                {item.timestamp && (
                  <div className="flex items-center text-gray-300 bg-gray-900/50 px-3 py-1.5 rounded-lg border border-gray-700/50">
                    <Calendar className="w-4 h-4 mr-2 text-orange-500" />
                    {new Date(item.timestamp).toLocaleDateString()}
                  </div>
                )}
                <div className={`flex items-center text-gray-300 bg-gray-900/50 px-3 py-1.5 rounded-lg border transition-all duration-500 ${
                  markedFound ? 'border-green-500/50' : 'border-gray-700/50'
                }`}>
                  {markedFound ? <CheckCircle className="w-4 h-4 mr-2 text-green-400" /> : <AlertCircle className="w-4 h-4 mr-2 text-orange-500" />}
                  Status: <span className={`ml-1 capitalize font-medium ${markedFound ? 'text-green-400' : 'text-white'}`}>{markedFound ? 'Resolved' : item.status}</span>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-xl font-semibold text-white border-b border-gray-700/50 pb-2">Description</h3>
                <p className="text-gray-300 leading-relaxed whitespace-pre-line">
                  {additionalDesc || "No additional description provided for this item."}
                </p>
              </div>
            </div>

            <div className="w-full md:w-72 shrink-0 bg-gray-900/50 rounded-xl p-6 border border-gray-700/50">
              <h3 className="text-lg font-semibold text-white mb-4">Contact Reporter</h3>
              <p className="text-sm text-gray-400 mb-6">
                Think this is your item or have information about it? Get in touch with the person who reported it.
              </p>
              
              {messageSent ? (
                <button 
                  disabled
                  className="w-full font-medium py-3 rounded-xl transition-colors flex items-center justify-center mb-4 shadow-lg bg-green-500 text-white shadow-green-500/20 cursor-default"
                >
                  <Check className="w-5 h-5 mr-2" /> Message Sent!
                </button>
              ) : showTextBox ? (
                <div className="mb-4 bg-gray-900 border border-gray-700/50 rounded-xl overflow-hidden shadow-inner flex flex-col transition-all">
                  <textarea
                    value={messageText}
                    onChange={(e) => setMessageText(e.target.value)}
                    placeholder="Hi, I have some info about this..."
                    className="w-full bg-transparent text-white text-sm p-3 focus:outline-none resize-none h-24"
                    disabled={isMessaging}
                  />
                  <div className="flex px-3 pb-3 gap-3 border-t border-gray-800/50 pt-3">
                    <button 
                      onClick={() => setShowTextBox(false)}
                      disabled={isMessaging}
                      className="flex-1 py-2 text-sm text-gray-400 hover:text-white transition-colors font-medium bg-gray-800 rounded-lg"
                    >
                      Cancel
                    </button>
                    <button 
                      onClick={handleMessage}
                      disabled={isMessaging || !messageText.trim()}
                      className="flex-1 bg-orange-500 hover:bg-orange-600 disabled:bg-orange-500/50 disabled:cursor-not-allowed text-white text-sm font-medium py-2 rounded-lg transition-colors flex justify-center items-center shadow-lg shadow-orange-500/20"
                    >
                      {isMessaging ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : 'Send'}
                    </button>
                  </div>
                </div>
              ) : (
                <button 
                  onClick={() => setShowTextBox(true)}
                  className="w-full font-medium py-3 rounded-xl transition-colors flex items-center justify-center mb-4 shadow-lg bg-orange-500 hover:bg-orange-600 text-white shadow-orange-500/20"
                >
                  <MessageSquare className="w-5 h-5 mr-2" />
                  Message Reporter
                </button>
              )}

              <button 
                onClick={handleToggleFound}
                disabled={isMarkingFound}
                className={`w-full font-medium py-3 rounded-xl transition-all flex items-center justify-center mb-4 shadow-lg ${
                  markedFound
                    ? 'bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white border border-red-500/30 hover:border-red-500 shadow-red-500/10'
                    : 'bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-400 hover:to-emerald-500 text-white shadow-green-500/20'
                }`}
              >
                {isMarkingFound ? <div className="w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin mr-2" /> : (markedFound ? <X className="w-5 h-5 mr-2" /> : <CheckCircle className="w-5 h-5 mr-2" />)}
                {markedFound ? 'Mark as Lost' : 'Mark as Found'}
              </button>

              <button 
                onClick={handleFlag}
                disabled={flagged || isFlagging}
                className={`w-full font-medium py-3 rounded-xl transition-colors flex items-center justify-center ${
                  flagged
                    ? 'bg-red-500/20 text-red-500 cursor-default'
                    : isFlagging
                      ? 'bg-gray-800/70 text-gray-400 cursor-wait'
                      : 'bg-gray-800 hover:bg-gray-700 text-white'
                }`}
              >
                {flagged ? <Check className="w-5 h-5 mr-2" /> : isFlagging ? <div className="w-5 h-5 border-2 border-gray-400/30 border-t-gray-400 rounded-full animate-spin mr-2" /> : <Flag className="w-5 h-5 mr-2" />}
                {flagged ? 'Flagged for Review' : isFlagging ? 'Submitting...' : 'Flag Item'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ItemDetail;
