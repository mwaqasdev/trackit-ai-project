import React, { useState, useEffect } from 'react';
import { Search, MapPin, Calendar, CheckCircle, PackageCheck, Edit2, Trash2, Save, X } from 'lucide-react';

const MyClaims = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  // Edit state
  const [editingClaimId, setEditingClaimId] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editLocation, setEditLocation] = useState('');

  useEffect(() => {
    fetchItems();
  }, []);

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

  const handleResolve = async (id) => {
    try {
      const res = await fetch(`http://localhost:8000/items/${id}/resolve`, {
        method: 'PUT'
      });
      if (res.ok) {
        setItems(items.map(item => item.id === id ? { ...item, status: 'resolved' } : item));
      }
    } catch (err) {
      console.error("Failed to resolve item:", err);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this report?")) return;
    try {
      const res = await fetch(`http://localhost:8000/items/${id}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        setItems(items.filter(item => item.id !== id));
      }
    } catch (err) {
      console.error("Failed to delete item:", err);
    }
  };

  const startEditing = (item) => {
    setEditingClaimId(item.id);
    const parts = item.description.split(" - ");
    setEditTitle(parts[0] || "");
    setEditDescription(parts.slice(1).join(" - ") || "");
    setEditLocation(item.location || '');
  };

  const handleSaveEdit = async (id) => {
    const fullDescription = editDescription.trim() ? `${editTitle.trim()} - ${editDescription.trim()}` : editTitle.trim();
    try {
      const res = await fetch(`http://localhost:8000/items/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ description: fullDescription, location: editLocation })
      });
      if (res.ok) {
        setItems(items.map(item => 
          item.id === id 
            ? { ...item, description: fullDescription, location: editLocation } 
            : item
        ));
        setEditingClaimId(null);
      }
    } catch (err) {
      console.error("Failed to edit item:", err);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-full">
        <p className="text-orange-500 text-xl font-medium animate-pulse">Loading your claims...</p>
      </div>
    );
  }

  const activeClaims = items.filter(i => i.status === 'active');
  const resolvedClaims = items.filter(i => i.status === 'resolved');

  return (
    <div className="max-w-6xl mx-auto animation-fade-in">
      <div className="mb-10">
        <h2 className="text-3xl font-bold text-white tracking-tight">My Claims</h2>
        <p className="text-gray-400 mt-2">Manage your reported lost and found items.</p>
      </div>

      <div className="mb-12">
        <h3 className="text-xl font-semibold text-white mb-4 flex items-center border-b border-gray-800 pb-2">
          Active Claims ({activeClaims.length})
        </h3>
        {activeClaims.length === 0 ? (
          <p className="text-gray-500 italic">No active claims found.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {activeClaims.map(item => (
              <div key={item.id} className="bg-gray-800/40 border border-gray-700/50 rounded-2xl p-5 flex flex-col md:flex-row items-start gap-4 hover:border-orange-500/30 transition-colors">
                <div className="w-full md:w-24 h-40 md:h-24 bg-gray-900 rounded-lg overflow-hidden shrink-0 flex items-center justify-center relative">
                  {item.image_filename ? (
                    <img src={`http://localhost:8000/uploads/${item.image_filename}`} className="w-full h-full object-cover" alt="" />
                  ) : (
                    <Search className="w-6 h-6 text-gray-700" />
                  )}
                  <div className="absolute top-2 left-2 md:hidden">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                      item.report_type === 'lost' ? 'bg-red-500/80 text-white' : 'bg-green-500/80 text-white'
                    }`}>
                      {item.report_type}
                    </span>
                  </div>
                </div>
                <div className="flex-1 w-full">
                  <div className="flex justify-between items-start mb-2">
                    {editingClaimId === item.id ? (
                      <input 
                        type="text" 
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        className="w-full bg-gray-900 border border-orange-500/50 rounded px-2 py-1 text-white text-lg font-medium focus:outline-none"
                        placeholder="Item Title"
                      />
                    ) : (
                      <h4 className="text-lg font-medium text-white capitalize pr-2">{item.description}</h4>
                    )}
                    
                    <div className="flex items-center space-x-1 shrink-0">
                      <span className={`hidden md:inline-block px-2 py-0.5 rounded text-xs font-bold uppercase mr-2 ${
                        item.report_type === 'lost' ? 'bg-red-500/20 text-red-400 border border-red-500/20' : 'bg-green-500/20 text-green-400 border border-green-500/20'
                      }`}>
                        {item.report_type}
                      </span>
                      {editingClaimId !== item.id && (
                        <>
                          <button onClick={() => startEditing(item)} className="p-1.5 bg-gray-700/50 hover:bg-gray-600 rounded-md text-gray-400 hover:text-white transition-colors" title="Edit">
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button onClick={() => handleDelete(item.id)} className="p-1.5 bg-red-500/10 hover:bg-red-500/20 rounded-md text-red-400 hover:text-red-300 transition-colors" title="Delete">
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                  
                  {editingClaimId === item.id ? (
                    <div className="mb-4 space-y-2 mt-2">
                      <input 
                        type="text" 
                        value={editDescription}
                        onChange={(e) => setEditDescription(e.target.value)}
                        className="w-full bg-gray-900 border border-orange-500/50 rounded px-2 py-1 text-sm text-gray-300 focus:outline-none"
                        placeholder="Additional Description"
                      />
                      <input 
                        type="text" 
                        value={editLocation}
                        onChange={(e) => setEditLocation(e.target.value)}
                        className="w-full bg-gray-900 border border-orange-500/50 rounded px-2 py-1 text-sm text-gray-300 focus:outline-none"
                        placeholder="Location"
                      />
                      <div className="flex space-x-2 mt-3">
                        <button onClick={() => handleSaveEdit(item.id)} className="flex items-center bg-green-500/20 hover:bg-green-500/30 text-green-400 text-xs font-medium px-3 py-1.5 rounded transition-colors">
                          <Save className="w-3.5 h-3.5 mr-1" /> Save
                        </button>
                        <button onClick={() => setEditingClaimId(null)} className="flex items-center bg-gray-700 hover:bg-gray-600 text-gray-300 text-xs font-medium px-3 py-1.5 rounded transition-colors">
                          <X className="w-3.5 h-3.5 mr-1" /> Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <p className="text-sm text-gray-400 mb-4 flex items-center"><MapPin className="w-3.5 h-3.5 mr-1"/> {item.location}</p>
                      
                      <button 
                        onClick={() => handleResolve(item.id)}
                        className="bg-orange-500 hover:bg-orange-600 text-white text-sm font-medium py-2 px-4 rounded-lg transition-colors flex items-center w-fit"
                      >
                        <CheckCircle className="w-4 h-4 mr-2" />
                        Mark as {item.report_type === 'lost' ? 'Found' : 'Returned'}
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div>
        <h3 className="text-xl font-semibold text-white mb-4 flex items-center border-b border-gray-800 pb-2">
          Resolved Claims ({resolvedClaims.length})
        </h3>
        {resolvedClaims.length === 0 ? (
          <p className="text-gray-500 italic">No resolved claims yet.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 opacity-75">
            {resolvedClaims.map(item => (
              <div key={item.id} className="bg-gray-800/20 border border-green-500/30 rounded-2xl p-5 flex items-start gap-4 relative group">
                <div className="w-20 h-20 bg-gray-900 rounded-lg overflow-hidden shrink-0 flex items-center justify-center grayscale">
                  {item.image_filename ? (
                    <img src={`http://localhost:8000/uploads/${item.image_filename}`} className="w-full h-full object-cover" alt="" />
                  ) : (
                    <Search className="w-5 h-5 text-gray-700" />
                  )}
                </div>
                <div className="flex-1">
                  <h4 className="text-base font-medium text-gray-300 capitalize line-through decoration-gray-600 pr-8">{item.description}</h4>
                  <div className="mt-2 flex items-center text-green-400 text-sm font-medium bg-green-500/10 px-3 py-1.5 rounded-lg w-fit border border-green-500/20">
                    <PackageCheck className="w-4 h-4 mr-2" />
                    {item.report_type === 'lost' ? 'Successfully Recovered' : 'Successfully Returned'}
                  </div>
                </div>
                
                <button 
                  onClick={() => handleDelete(item.id)} 
                  className="absolute top-3 right-3 p-1.5 bg-red-500/10 opacity-0 group-hover:opacity-100 rounded-md text-red-400 hover:text-red-300 hover:bg-red-500/20 transition-all" 
                  title="Delete Record"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyClaims;
