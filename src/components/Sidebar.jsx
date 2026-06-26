import React from 'react';
import { Home, Search, PlusCircle, FileText, Bot } from 'lucide-react';

const Sidebar = ({ currentTab, setCurrentTab }) => {
  const navItems = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'ai-chat', label: 'Ask AI Assistant', icon: Bot },
    { id: 'report-lost', label: 'Report Lost', icon: Search },
    { id: 'report-found', label: 'Report Found', icon: PlusCircle },
    { id: 'my-claims', label: 'My Claims', icon: FileText },
  ];

  return (
    <aside className="w-64 bg-gray-800/80 backdrop-blur-xl border-r border-gray-700/50 h-screen sticky top-0 flex-col hidden md:flex">
      <div className="p-6">
        <h1 className="text-2xl font-bold bg-gradient-to-r from-orange-400 to-orange-600 bg-clip-text text-transparent tracking-tight">
          AI Finder
        </h1>
        <p className="text-sm text-gray-400 mt-1 font-medium">Lost & Found</p>
      </div>

      <nav className="flex-1 px-4 mt-6 space-y-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setCurrentTab(item.id)}
              className={`relative w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-300 group overflow-hidden ${
                isActive 
                  ? 'bg-orange-500/10 text-orange-500 shadow-[inset_0_0_12px_rgba(249,115,22,0.1)]' 
                  : 'text-gray-400 hover:bg-gray-700/50 hover:text-gray-100'
              }`}
            >
              <Icon 
                className={`w-5 h-5 transition-transform duration-300 ${
                  isActive ? 'scale-110' : 'group-hover:scale-110'
                }`} 
              />
              <span className="font-medium">{item.label}</span>
              {isActive && (
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1.5 h-8 bg-orange-500 rounded-r-full shadow-[0_0_8px_rgba(249,115,22,0.6)]" />
              )}
            </button>
          );
        })}
      </nav>
      
      <div className="p-4 mt-auto">
        <div className="bg-gray-700/30 p-4 rounded-xl border border-gray-600/30 hover:bg-gray-700/50 transition-colors cursor-pointer">
           <div className="flex items-center space-x-3">
             <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-orange-600 to-orange-400 flex items-center justify-center text-white font-bold shadow-lg">
               JD
             </div>
             <div className="text-left">
               <p className="text-sm font-medium text-white">John Doe</p>
               <p className="text-xs text-gray-400">Student</p>
             </div>
           </div>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
