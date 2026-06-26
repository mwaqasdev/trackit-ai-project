import React, { useState } from 'react';
import Sidebar from './components/Sidebar';
import ReportSection from './components/ReportSection';
import Dashboard from './components/Dashboard';
import MyClaims from './components/MyClaims';
import Chatbot from './components/Chatbot';
import ItemDetail from './components/ItemDetail';
import { Search, ListFilter, Bell } from 'lucide-react';

const PlaceholderView = ({ title, description }) => (
  <div className="flex flex-col items-center justify-center h-full text-center animation-fade-in p-8">
    <div className="w-24 h-24 bg-gray-800 rounded-full flex items-center justify-center mb-6 shadow-inner border border-gray-700/50">
      <Search className="w-10 h-10 text-orange-500/50" />
    </div>
    <h2 className="text-3xl font-bold text-white mb-3">{title}</h2>
    <p className="text-gray-400 max-w-md">{description}</p>
    {title === 'Home Dashboard' && (
      <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-4 w-full max-w-3xl">
        <div className="bg-gray-800/40 p-6 rounded-2xl border border-gray-700/50 hover:border-orange-500/30 transition-colors">
          <p className="text-4xl font-bold text-orange-500 mb-2">142</p>
          <p className="text-sm font-medium text-gray-400">Items Found</p>
        </div>
        <div className="bg-gray-800/40 p-6 rounded-2xl border border-gray-700/50 hover:border-orange-500/30 transition-colors">
          <p className="text-4xl font-bold text-orange-500 mb-2">89</p>
          <p className="text-sm font-medium text-gray-400">Items Lost</p>
        </div>
        <div className="bg-gray-800/40 p-6 rounded-2xl border border-gray-700/50 hover:border-orange-500/30 transition-colors">
          <p className="text-4xl font-bold text-orange-500 mb-2">94%</p>
          <p className="text-sm font-medium text-gray-400">Match Rate</p>
        </div>
      </div>
    )}
  </div>
);

function App() {
  const [currentTab, setCurrentTab] = useState('home');
  const [selectedItem, setSelectedItem] = useState(null);
  const [showNotifications, setShowNotifications] = useState(false);
  const [hasNewNotification, setHasNewNotification] = useState(true);

  const navigateToItem = (item) => {
    setSelectedItem(item);
    setCurrentTab('item-detail');
  };

  const renderContent = () => {
    switch (currentTab) {
      case 'home':
        return <Dashboard navigateToItem={navigateToItem} />;
      case 'ai-chat':
        return <Chatbot navigateToItem={navigateToItem} />;
      case 'report-lost':
        return <ReportSection key="lost" type="lost" />;
      case 'report-found':
        return <ReportSection key="found" type="found" />;
      case 'my-claims':
        return <MyClaims />;
      case 'item-detail':
        return selectedItem ? <ItemDetail item={selectedItem} goBack={() => setCurrentTab('home')} onMarkFound={(id) => setSelectedItem(prev => prev ? {...prev, status: 'resolved'} : prev)} /> : <Dashboard navigateToItem={navigateToItem} />;
      default:
        return <PlaceholderView title="Coming Soon" description="This section is under construction." />;
    }
  };

  return (
    <div className="flex h-screen bg-gray-900 overflow-hidden font-sans selection:bg-orange-500/30">
      <Sidebar currentTab={currentTab} setCurrentTab={setCurrentTab} />
      
      <main className="flex-1 flex flex-col h-full relative overflow-hidden">
        {/* Top Header for Mobile & Quick Actions */}
        <header className="h-20 border-b border-gray-800/50 bg-gray-900/50 backdrop-blur-lg flex items-center justify-between px-8 sticky top-0 z-10">
          <div className="md:hidden">
            <h1 className="text-xl font-bold bg-gradient-to-r from-orange-400 to-orange-600 bg-clip-text text-transparent">AI Finder</h1>
          </div>
          <div className="hidden md:flex items-center space-x-4 flex-1">
          </div>
          <div className="flex items-center space-x-4 relative">
            <button 
              onClick={() => setShowNotifications(!showNotifications)}
              className="p-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-full transition-colors relative"
            >
              <Bell className="w-5 h-5" />
              {hasNewNotification && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-orange-500 rounded-full border border-gray-900"></span>
              )}
            </button>
            
            {showNotifications && (
              <div className="absolute top-12 right-0 w-80 bg-gray-900 border border-gray-700/50 rounded-2xl shadow-2xl overflow-hidden animation-fade-in z-50">
                <div className="p-4 border-b border-gray-800 bg-gray-800/40 flex justify-between items-center">
                  <h3 className="text-white font-semibold">Notifications</h3>
                  {hasNewNotification && (
                    <span className="text-xs text-orange-500 font-medium bg-orange-500/10 px-2 py-1 rounded-full">1 New</span>
                  )}
                </div>
                <div className="p-2 max-h-64 overflow-y-auto">
                  <div 
                    onClick={() => setHasNewNotification(false)}
                    className={`p-3 rounded-xl transition-colors cursor-pointer group ${hasNewNotification ? 'hover:bg-gray-800/60 bg-gray-800/20' : 'hover:bg-gray-800/60 opacity-60'}`}
                  >
                    <div className="flex gap-3">
                      <div className="w-8 h-8 rounded-full bg-green-500/20 flex items-center justify-center shrink-0">
                        <Search className="w-4 h-4 text-green-500" />
                      </div>
                      <div>
                        <p className="text-sm text-gray-200 group-hover:text-white transition-colors">A potential match was found for your <span className="font-semibold text-orange-400">Keys</span>!</p>
                        <p className="text-xs text-gray-500 mt-1">2 hours ago</p>
                      </div>
                    </div>
                  </div>
                  <div className="p-3 hover:bg-gray-800/60 rounded-xl transition-colors cursor-pointer group opacity-60">
                    <div className="flex gap-3">
                      <div className="w-8 h-8 rounded-full bg-blue-500/20 flex items-center justify-center shrink-0">
                        <Bell className="w-4 h-4 text-blue-500" />
                      </div>
                      <div>
                        <p className="text-sm text-gray-200 group-hover:text-white transition-colors">Welcome to AI Finder! Report your first item to get started.</p>
                        <p className="text-xs text-gray-500 mt-1">1 day ago</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </header>

        {/* Main Content Area */}
        <div className="flex-1 overflow-y-auto p-4 md:p-8 scroll-smooth">
          {renderContent()}
        </div>
      </main>
    </div>
  );
}

export default App;
