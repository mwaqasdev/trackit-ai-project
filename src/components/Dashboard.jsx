import React, { useState, useEffect } from 'react';
import { MapPin, Calendar, Search, Edit2, Check, X } from 'lucide-react';

const Dashboard = ({ navigateToItem }) => {
  const [items, setItems] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  
  // Tag editing state
  const [editingId, setEditingId] = useState(null);
  const [editTagsValue, setEditTagsValue] = useState('');

  const fetchItems = () => {
    fetch('http://localhost:8000/items')
      .then(res => res.json())
      .then(data => {
        setItems(data.items || []);
        setLoading(false);
      })
      .catch(err => {
        console.error("Failed to fetch items:", err);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchItems();
  }, []);

  const handleSaveTags = async (id) => {
    try {
      const res = await fetch(`http://localhost:8000/items/${id}/tags`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tags: editTagsValue })
      });
      if (res.ok) {
        // Update local state
        setItems(items.map(item => item.id === id ? { ...item, ai_tags: editTagsValue } : item));
      }
    } catch (err) {
      console.error("Failed to update tags:", err);
    }
    setEditingId(null);
  };

  const filteredItems = items.filter(item => {
    if (filter === 'all') return true;
    return item.report_type === filter;
  });

  if (loading) {
    return (
      <div className="flex justify-center items-center h-full">
        <p className="text-orange-500 text-xl font-medium animate-pulse">Loading database items...</p>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto animation-fade-in">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-white tracking-tight">Reported Items Feed</h2>
        <p className="text-gray-400 mt-2">Browse recently reported lost and found items.</p>
      </div>

      <div className="flex space-x-3 mb-6">
        {['all', 'lost', 'found'].map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-lg text-sm font-medium capitalize transition-colors ${
              filter === f 
                ? 'bg-orange-500 text-white' 
                : 'bg-gray-800 text-gray-400 hover:text-white hover:bg-gray-700'
            }`}
          >
            {f} Items
          </button>
        ))}
      </div>

      {filteredItems.length === 0 ? (
        <div className="text-center py-20 bg-gray-800/20 rounded-2xl border border-gray-700/50">
          <Search className="w-12 h-12 text-gray-600 mx-auto mb-4" />
          <h3 className="text-xl font-medium text-gray-300">No items found</h3>
          <p className="text-gray-500 mt-2">There are no {filter !== 'all' ? filter : ''} items reported yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredItems.map(item => (
            <div key={item.id} onClick={() => navigateToItem(item)} className="bg-gray-800/40 border border-gray-700/50 rounded-2xl overflow-hidden hover:border-orange-500/50 transition-colors group relative cursor-pointer">
              <div className="h-48 bg-gray-900 relative">
                {item.image_filename ? (
                  <img 
                    src={`http://localhost:8000/uploads/${item.image_filename}`} 
                    alt={item.description}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Search className="w-8 h-8 text-gray-700" />
                  </div>
                )}
                {/* Badge */}
                <div className="absolute top-4 left-4">
                  <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider shadow-lg transition-all duration-500 ${
                    item.status === 'resolved'
                      ? 'bg-green-500 text-white shadow-green-500/40 border border-green-400'
                      : item.report_type === 'lost' ? 'bg-red-500 text-white shadow-red-500/40 border border-red-400' : 'bg-green-500 text-white shadow-green-500/40 border border-green-400'
                  }`}>
                    {item.status === 'resolved' ? 'found' : item.report_type}
                  </span>
                </div>
              </div>
              
              <div className="p-5">
                <h3 className="text-lg font-medium text-white mb-2 capitalize line-clamp-1">{item.description}</h3>
                

                
                <div className="flex items-center text-sm text-gray-400 mb-2">
                  <MapPin className="w-4 h-4 mr-2 text-gray-500" />
                  <span className="truncate">{item.location}</span>
                </div>
                
                <div className="flex items-center text-sm text-gray-400">
                  <Calendar className="w-4 h-4 mr-2 text-gray-500" />
                  <span>{new Date(item.timestamp).toLocaleDateString()}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Dashboard;
