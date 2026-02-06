import React, { useState } from 'react';
import { DesignResult } from '../types';
import Button from '../components/Button';

interface DesignGalleryProps {
  designs: DesignResult[];
  onSelectDesign: (design: DesignResult) => void;
  onCreateNew: () => void;
  onRename: (id: string, newName: string) => void;
}

const DesignGallery: React.FC<DesignGalleryProps> = ({ designs, onSelectDesign, onCreateNew, onRename }) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [tempName, setTempName] = useState('');

  const startEditing = (design: DesignResult, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingId(design.id);
    setTempName(design.name || 'Untitled Design');
  };

  const saveName = (id: string, e?: React.FormEvent | React.MouseEvent) => {
    if (e) e.stopPropagation();
    onRename(id, tempName);
    setEditingId(null);
  };

  const handleInputClick = (e: React.MouseEvent) => {
    e.stopPropagation();
  };

  return (
    <div className="pt-20 pb-24 px-4 max-w-6xl mx-auto min-h-screen">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">My Saved Designs</h1>
          <p className="text-slate-500 mt-1">Your collection of dream spaces.</p>
        </div>
        <Button onClick={onCreateNew}>+ New Design</Button>
      </div>

      {designs.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-slate-300">
          <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-400">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-slate-900">No designs yet</h3>
          <p className="text-slate-500 mb-6">Start your first project to see it here.</p>
          <Button variant="outline" onClick={onCreateNew}>Create Design</Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {designs.map((design) => (
            <div 
              key={design.id} 
              className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden cursor-pointer hover:shadow-md transition-shadow group"
              onClick={() => onSelectDesign(design)}
            >
              <div className="relative h-48 overflow-hidden">
                <img 
                  src={design.generatedImageUrl} 
                  alt={design.name || 'Room Design'} 
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                />
                <div className="absolute top-2 right-2 bg-white/90 backdrop-blur px-2 py-1 rounded text-xs font-bold text-indigo-600">
                  {design.products.length} Items
                </div>
              </div>
              <div className="p-4">
                <div className="flex items-center justify-between mb-1">
                    {editingId === design.id ? (
                        <div className="flex-1 flex gap-2 mr-2">
                            <input 
                                type="text" 
                                value={tempName}
                                onChange={(e) => setTempName(e.target.value)}
                                onClick={handleInputClick}
                                className="flex-1 border border-orange-300 rounded px-2 py-1 text-sm font-bold text-slate-900 outline-none ring-1 ring-orange-500 bg-transparent"
                                autoFocus
                                onKeyDown={(e) => {
                                    if(e.key === 'Enter') saveName(design.id);
                                }}
                            />
                            <button 
                                onClick={(e) => saveName(design.id, e)}
                                className="text-green-600 hover:text-green-700 bg-green-50 p-1 rounded"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                </svg>
                            </button>
                        </div>
                    ) : (
                        <div className="flex items-center gap-2 flex-1 group/title">
                            <h3 className="font-bold text-slate-900 text-lg truncate">{design.name || 'Untitled Design'}</h3>
                            <button 
                                onClick={(e) => startEditing(design, e)}
                                className="opacity-0 group-hover/title:opacity-100 text-slate-400 hover:text-slate-600 transition-opacity"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                                </svg>
                            </button>
                        </div>
                    )}
                </div>
                
                <div className="flex flex-wrap gap-2 mb-3">
                  <span className="text-xs bg-slate-100 text-slate-600 px-2 py-1 rounded-full">{design.request.style}</span>
                  <span className="text-xs bg-slate-100 text-slate-600 px-2 py-1 rounded-full">{design.request.roomType}</span>
                </div>
                <div className="text-xs text-slate-400">
                   Created {new Date(design.timestamp).toLocaleDateString()}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default DesignGallery;