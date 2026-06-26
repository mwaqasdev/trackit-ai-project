import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Search, MapPin, X, Calendar, CheckCircle } from 'lucide-react';

const Chatbot = ({ navigateToItem }) => {
  const [messages, setMessages] = useState([
    { role: 'ai', text: "Hi there! I'm the AI Finder Assistant. What are you looking for today? (e.g., 'I lost a red mug near the library')" }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [resolvedItems, setResolvedItems] = useState({});
  const [markingItems, setMarkingItems] = useState({});
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMessage = input.trim();
    setMessages(prev => [...prev, { role: 'user', text: userMessage }]);
    setInput('');
    setIsLoading(true);

    try {
      const res = await fetch('http://localhost:8000/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userMessage })
      });
      const data = await res.json();
      
      setMessages(prev => [...prev, { 
        role: 'ai', 
        text: data.reply,
        items: data.items 
      }]);
    } catch (err) {
      setMessages(prev => [...prev, { 
        role: 'ai', 
        text: "Sorry, I'm having trouble connecting to the server right now." 
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleFound = async (e, itemId) => {
    e.stopPropagation();
    setMarkingItems(prev => ({ ...prev, [itemId]: true }));
    const endpoint = resolvedItems[itemId] ? 'unresolve' : 'resolve';
    try {
      const res = await fetch(`http://localhost:8000/items/${itemId}/${endpoint}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' }
      });
      if (res.ok) {
        setResolvedItems(prev => {
          const newResolved = { ...prev };
          if (newResolved[itemId]) {
            delete newResolved[itemId];
          } else {
            newResolved[itemId] = true;
          }
          return newResolved;
        });
      }
    } catch (err) {
      console.error(`Failed to toggle item status:`, err);
    } finally {
      setMarkingItems(prev => ({ ...prev, [itemId]: false }));
    }
  };

  return (
    <div className="max-w-4xl mx-auto h-[calc(100vh-8rem)] flex flex-col bg-gray-800/40 rounded-2xl border border-gray-700/50 overflow-hidden animation-fade-in shadow-2xl">
      {/* Header */}
      <div className="bg-gray-900/80 p-4 border-b border-gray-700/50 flex items-center space-x-3">
        <div className="w-10 h-10 bg-orange-500/20 rounded-full flex items-center justify-center shadow-inner">
          <Bot className="w-6 h-6 text-orange-500" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-white tracking-tight">AI Finder Assistant</h2>
          <p className="text-xs text-gray-400">Powered by Natural Language Processing</p>
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6">
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`flex max-w-[85%] md:max-w-[70%] ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
              <div className={`shrink-0 w-8 h-8 rounded-full flex items-center justify-center mt-1 ${
                msg.role === 'user' ? 'bg-gray-700 text-white ml-3 shadow-inner' : 'bg-orange-500/20 text-orange-500 mr-3 shadow-inner'
              }`}>
                {msg.role === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
              </div>
              <div className="flex flex-col">
                <div className={`p-4 rounded-2xl ${
                  msg.role === 'user' 
                    ? 'bg-gradient-to-br from-orange-500 to-orange-600 text-white rounded-tr-none shadow-orange-500/20' 
                    : 'bg-gray-700/50 text-gray-100 rounded-tl-none border border-gray-600/50 backdrop-blur-md'
                } shadow-lg`}>
                  <p className="text-sm md:text-base leading-relaxed">{msg.text}</p>
                </div>
                
                {/* Render Item Matches inline */}
                {msg.items && msg.items.length > 0 && (
                  <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {msg.items.map(item => (
                      <div key={item.id} onClick={() => setSelectedItem(item)} className="bg-gray-800/80 border border-gray-600/50 rounded-xl p-3 flex items-start gap-3 hover:border-orange-500/50 transition-colors cursor-pointer group shadow-md">
                        <div className="w-16 h-16 bg-gray-900 rounded-lg overflow-hidden shrink-0 flex items-center justify-center relative">
                          {item.image_filename ? (
                            <img src={`http://localhost:8000/uploads/${item.image_filename}`} className="w-full h-full object-cover" alt="" />
                          ) : (
                            <Search className="w-5 h-5 text-gray-600" />
                          )}
                          <div className={`absolute top-0 left-0 w-full h-1 transition-all duration-500 ${resolvedItems[item.id] ? 'bg-green-500' : item.report_type === 'lost' ? 'bg-red-500' : 'bg-green-500'}`} />
                        </div>
                        <div className="overflow-hidden flex-1">
                          <h4 className="text-sm font-semibold text-white truncate capitalize group-hover:text-orange-400 transition-colors">{item.description}</h4>
                          <p className="text-xs text-gray-400 mt-1 flex items-center truncate">
                            <MapPin className="w-3 h-3 mr-1 shrink-0" /> {item.location}
                          </p>
                        </div>
                        <button
                          onClick={(e) => handleToggleFound(e, item.id)}
                          disabled={markingItems[item.id]}
                          className={`shrink-0 ml-2 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1 ${
                            resolvedItems[item.id]
                              ? 'bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white border border-red-500/30'
                              : markingItems[item.id]
                                ? 'bg-gray-700 text-gray-400 cursor-wait'
                                : 'bg-green-500/20 text-green-400 hover:bg-green-500 hover:text-white border border-green-500/30 hover:border-green-400'
                          }`}
                          title={resolvedItems[item.id] ? "Mark as Lost" : "Mark as Found"}
                        >
                          {markingItems[item.id] ? (
                            <div className="w-3 h-3 border-2 border-current border-t-transparent rounded-full animate-spin" />
                          ) : (
                            resolvedItems[item.id] ? <X className="w-3.5 h-3.5" /> : <CheckCircle className="w-3.5 h-3.5" />
                          )}
                          {resolvedItems[item.id] ? 'Lost' : markingItems[item.id] ? '' : 'Found'}
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
        
        {isLoading && (
          <div className="flex justify-start">
            <div className="flex flex-row max-w-[85%]">
              <div className="shrink-0 w-8 h-8 rounded-full flex items-center justify-center mt-1 bg-orange-500/20 text-orange-500 mr-3 shadow-inner">
                <Bot className="w-4 h-4" />
              </div>
              <div className="bg-gray-700/50 p-4 rounded-2xl rounded-tl-none border border-gray-600/50 shadow-lg flex items-center space-x-2 backdrop-blur-md">
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" />
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }} />
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-4 bg-gray-900/80 border-t border-gray-700/50 backdrop-blur-md">
        <form onSubmit={handleSend} className="relative flex items-center">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Describe what you lost..."
            className="w-full bg-gray-800/80 border border-gray-600/50 rounded-full pl-6 pr-14 py-3 md:py-4 text-white placeholder-gray-500 focus:outline-none focus:border-orange-500/50 focus:ring-1 focus:ring-orange-500/50 transition-all shadow-inner"
            disabled={isLoading}
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className="absolute right-2 p-2.5 bg-orange-500 text-white rounded-full hover:bg-orange-400 transition-transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-orange-500/20"
          >
            <Send className="w-5 h-5 ml-0.5" />
          </button>
        </form>
      </div>

      {/* Item Modal */}
      {selectedItem && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animation-fade-in" onClick={() => setSelectedItem(null)}>
          <div className="bg-gray-900 border border-gray-700/50 rounded-2xl w-full max-w-md overflow-hidden shadow-2xl relative" onClick={e => e.stopPropagation()}>
            <button onClick={() => setSelectedItem(null)} className="absolute top-4 right-4 bg-black/50 p-2 rounded-full text-white hover:bg-black/70 transition-colors z-10">
              <X className="w-5 h-5" />
            </button>
            <div className="h-64 bg-gray-800 relative">
              {selectedItem.image_filename ? (
                <img src={`http://localhost:8000/uploads/${selectedItem.image_filename}`} className="w-full h-full object-cover" alt="" />
              ) : (
                <div className="w-full h-full flex items-center justify-center"><Search className="w-12 h-12 text-gray-700" /></div>
              )}
              <div className="absolute top-4 left-4">
                <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider shadow-lg transition-all duration-500 ${
                  resolvedItems[selectedItem.id]
                    ? 'bg-green-500 text-white shadow-green-500/40 border border-green-400'
                    : selectedItem.report_type === 'lost' ? 'bg-red-500 text-white shadow-red-500/40 border border-red-400' : 'bg-green-500 text-white shadow-green-500/40 border border-green-400'
                }`}>
                  {resolvedItems[selectedItem.id] ? 'found' : selectedItem.report_type}
                </span>
              </div>
            </div>
            <div className="p-6">
              <h3 className="text-2xl font-bold text-white mb-2 capitalize">{selectedItem.description.split(' - ')[0]}</h3>
              {selectedItem.description.includes(' - ') && (
                <p className="text-gray-300 mb-4">{selectedItem.description.split(' - ').slice(1).join(' - ')}</p>
              )}
              <div className="space-y-3 mt-6">
                <div className="flex items-center text-sm text-gray-400">
                  <MapPin className="w-5 h-5 mr-3 text-orange-500" />
                  <span>{selectedItem.location}</span>
                </div>
                {selectedItem.timestamp && (
                  <div className="flex items-center text-sm text-gray-400">
                    <Calendar className="w-5 h-5 mr-3 text-orange-500" />
                    <span>{new Date(selectedItem.timestamp).toLocaleDateString()}</span>
                  </div>
                )}
              </div>
              <div className="flex gap-3 mt-8">
                <button
                  onClick={(e) => handleToggleFound(e, selectedItem.id)}
                  disabled={markingItems[selectedItem.id]}
                  className={`flex-1 font-medium py-3 rounded-xl transition-all flex items-center justify-center shadow-lg ${
                    resolvedItems[selectedItem.id]
                      ? 'bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white border border-red-500/30 shadow-red-500/10'
                      : markingItems[selectedItem.id]
                        ? 'bg-gray-800/70 text-gray-400 cursor-wait'
                        : 'bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-400 hover:to-emerald-500 text-white shadow-green-500/20'
                  }`}
                >
                  {markingItems[selectedItem.id] ? (
                    <div className="w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin mr-2" />
                  ) : (
                    resolvedItems[selectedItem.id] ? <X className="w-5 h-5 mr-2" /> : <CheckCircle className="w-5 h-5 mr-2" />
                  )}
                  {resolvedItems[selectedItem.id] ? 'Mark as Lost' : markingItems[selectedItem.id] ? 'Updating...' : 'Mark as Found'}
                </button>
                <button 
                  onClick={() => {
                    navigateToItem(selectedItem);
                    setSelectedItem(null);
                  }} 
                  className="flex-1 bg-orange-500 hover:bg-orange-600 text-white font-medium py-3 rounded-xl transition-colors shadow-lg shadow-orange-500/20"
                >
                  View Details
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Chatbot;
