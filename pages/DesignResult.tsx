import React, { useEffect, useState } from 'react';
import { DesignRequest, Product, DesignResult as DesignResultType } from '../types';
import { generateNewDesign, identifyProductsInDesign } from '../services/geminiService';
import { findClosestMatch } from '../services/retailService';
import Button from '../components/Button';
import CompareSlider from '../components/CompareSlider';
import ARView from '../components/ARView';

interface DesignResultProps {
  request: DesignRequest;
  onAddToCart: (product: Product, quantity: number) => void;
  onBack: () => void;
  onSave: (result: DesignResultType) => void;
  existingResult?: DesignResultType; // Pass if viewing a saved design
  isGuest?: boolean;
  onAuthTrigger?: () => void;
}

const GUEST_DESIGN_LIMIT = 3;
const GUEST_SAVE_LIMIT = 3;

const DesignResult: React.FC<DesignResultProps> = ({ request, onAddToCart, onBack, onSave, existingResult, isGuest, onAuthTrigger }) => {
  const [loading, setLoading] = useState(!existingResult);
  const [regenerating, setRegenerating] = useState(false);
  const [generatedImage, setGeneratedImage] = useState<string | null>(existingResult?.generatedImageUrl || null);
  const [products, setProducts] = useState<Product[]>(existingResult?.products || []);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [selectedQuantity, setSelectedQuantity] = useState(1);
  const [viewMode, setViewMode] = useState<'slider' | 'after'>('slider');
  const [isSaving, setIsSaving] = useState(false);
  const [hasSaved, setHasSaved] = useState(!!existingResult);
  const [showAR, setShowAR] = useState(false);
  
  // Guest Interaction State
  const [showGuestOverlay, setShowGuestOverlay] = useState(false);
  const [guestModalMode, setGuestModalMode] = useState<'shopping' | 'limit'>('shopping');
  
  // Regeneration State
  const [showRegenerateModal, setShowRegenerateModal] = useState(false);
  const [regenerationPrompt, setRegenerationPrompt] = useState('');

  useEffect(() => {
    // If user signs in while on this page, close the overlay
    if (!isGuest) setShowGuestOverlay(false);
  }, [isGuest]);

  // Main Design Generation Logic
  const processDesign = async (isRegeneration = false, additionalInput = '') => {
      if (isRegeneration) setRegenerating(true);
      
      // Track guest usage on every generation (initial or regeneration)
      if (isGuest) {
          const currentCount = parseInt(localStorage.getItem('lumina_guest_count') || '0');
          localStorage.setItem('lumina_guest_count', (currentCount + 1).toString());
      }
      
      try {
          // 1. Generate new image based on request
          const image = await generateNewDesign("Room analysis placeholder", request, additionalInput);
          setGeneratedImage(image);

          // 2. Identify products in the new image
          const aiIdentifiedItems = await identifyProductsInDesign(image);
          
          // 3. Match with retailer database (simulated external APIs)
          const matchedProducts: Product[] = [];
          for (const item of aiIdentifiedItems) {
            const match = await findClosestMatch(item);
            if (match) {
                matchedProducts.push(match);
            }
          }
          setProducts(matchedProducts);
          
          if (isRegeneration) {
              setRegenerating(false);
              setHasSaved(false); // Reset saved status on new gen
              setViewMode('after'); // Switch to result view to show hotspots
              setShowRegenerateModal(false);
              setRegenerationPrompt('');
          } else {
              setLoading(false);
              // Auto-switch to result view after initial load if products found so users see hotspots
              if (matchedProducts.length > 0) {
                  setViewMode('after'); 
              }
          }
      } catch (e) {
          console.error("Design process failed", e);
          setRegenerating(false);
          setLoading(false);
      }
  };

  useEffect(() => {
    if (existingResult) {
        // If we have an existing result with products, default to showing them
        if (existingResult.products.length > 0) {
            setViewMode('after');
        }
        return;
    }
    processDesign();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleRegenerateClick = () => {
      if (isGuest) {
          const currentCount = parseInt(localStorage.getItem('lumina_guest_count') || '0');
          if (currentCount >= GUEST_DESIGN_LIMIT) {
              setGuestModalMode('limit');
              setShowGuestOverlay(true);
              return;
          }
      }
      setShowRegenerateModal(true);
  };

  const handleConfirmRegenerate = () => {
      processDesign(true, regenerationPrompt);
  };

  const handleSave = () => {
    if (isGuest) {
      const currentSaveCount = parseInt(localStorage.getItem('lumina_guest_save_count') || '0');
      
      if (currentSaveCount >= GUEST_SAVE_LIMIT) {
          setGuestModalMode('limit');
          setShowGuestOverlay(true);
          return;
      }

      // Increment save count if under limit
      localStorage.setItem('lumina_guest_save_count', (currentSaveCount + 1).toString());
      // Proceed to save below...
    }

    if (generatedImage) {
      setIsSaving(true);
      const newDesign: DesignResultType = {
        id: crypto.randomUUID(),
        generatedImageUrl: generatedImage,
        products: products,
        timestamp: Date.now(),
        request: request,
        name: `${request.style} ${request.roomType}`
      };
      
      // Simulate save delay
      setTimeout(() => {
        onSave(newDesign);
        setIsSaving(false);
        setHasSaved(true);
      }, 500);
    }
  };

  const handleAddAllToCart = () => {
      if (isGuest) {
        setGuestModalMode('shopping');
        setShowGuestOverlay(true);
        return;
      }
      products.forEach(p => onAddToCart(p, 1));
  };

  const handleProductAction = (product: Product) => {
    if (isGuest) {
        setGuestModalMode('shopping');
        setShowGuestOverlay(true);
        return;
    }
    setSelectedQuantity(1); // Reset quantity
    setSelectedProduct(product);
  };

  if (loading) {
    return (
      <div className="h-[80vh] flex flex-col items-center justify-center p-6 text-center space-y-6">
        <div className="relative w-24 h-24">
            <div className="absolute top-0 left-0 w-full h-full border-4 border-orange-200 rounded-full animate-ping"></div>
            <div className="absolute top-0 left-0 w-full h-full border-4 border-orange-600 rounded-full animate-spin border-t-transparent"></div>
        </div>
        <div>
            <h2 className="text-xl font-bold text-slate-900">Dreaming up your new space...</h2>
            <p className="text-slate-500 mt-2">Connecting to design APIs and applying {request.style} style.</p>
        </div>
      </div>
    );
  }

  // AR View Override
  if (showAR && selectedProduct) {
    return <ARView product={selectedProduct} onClose={() => setShowAR(false)} />;
  }

  return (
    <div className="pb-24 bg-slate-50 min-h-screen">
      
      {/* Sticky Header with Actions */}
      {/* md:top-0 handles the case where Global Header is hidden on desktop */}
      <div className="px-6 py-4 bg-white/90 backdrop-blur border-b border-slate-200 flex justify-between items-center sticky top-16 md:top-0 z-30 shadow-sm transition-all duration-300">
         <h1 className="text-lg font-bold text-slate-900 hidden md:block">
            {request.style} {request.roomType}
         </h1>
         <div className="flex gap-2 w-full md:w-auto justify-between md:justify-end">
             <Button variant="ghost" onClick={onBack} className="text-sm px-3">
               &larr; Back
             </Button>
             <div className="flex gap-2">
                <Button 
                    variant="secondary" 
                    onClick={handleRegenerateClick} 
                    disabled={regenerating || isSaving}
                    isLoading={regenerating}
                    className="text-sm px-4"
                >
                    Regenerate
                </Button>
                <Button 
                variant={hasSaved ? "outline" : "primary"} 
                onClick={handleSave} 
                disabled={hasSaved || isSaving}
                className={`text-sm px-4 ${hasSaved ? "border-green-500 text-green-600 hover:text-green-700 hover:border-green-600" : ""}`}
                >
                    {hasSaved ? "Saved" : "Save Design"}
                </Button>
             </div>
         </div>
      </div>

      {/* Visualizer Area */}
      <div className="relative w-full h-[60vh] bg-slate-900 overflow-hidden group/visualizer">
        {generatedImage && (
          viewMode === 'slider' ? (
            <CompareSlider beforeImage={request.originalImage} afterImage={generatedImage} />
          ) : (
            <div className="relative w-full h-full">
                <img 
                src={generatedImage} 
                alt="Design" 
                className={`w-full h-full object-cover transition-opacity duration-300 ${regenerating ? 'opacity-50' : 'opacity-100'}`}
                />
                
                {/* Hotspots Overlay */}
                {!regenerating && (
                    <div className="absolute inset-0 pointer-events-none">
                        {products.map((p) => {
                            // Calculate position based on bounding box
                            let top = '50%';
                            let left = '50%';
                            
                            // Bounding box format: [ymin, xmin, ymax, xmax] (0-100 scale)
                            if (p.boundingBox && p.boundingBox.length === 4) {
                                const [ymin, xmin, ymax, xmax] = p.boundingBox;
                                // Center point
                                top = `${(ymin + ymax) / 2}%`;
                                left = `${(xmin + xmax) / 2}%`;
                            }

                            return (
                                <div
                                    key={p.id}
                                    style={{ top, left }}
                                    className="absolute transform -translate-x-1/2 -translate-y-1/2 pointer-events-auto"
                                >
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            handleProductAction(p);
                                        }}
                                        className="relative group focus:outline-none flex flex-col items-center"
                                        aria-label={`Shop ${p.name}`}
                                    >
                                        <div className="relative">
                                            <span className="absolute inline-flex h-full w-full rounded-full bg-orange-400 opacity-75 animate-ping"></span>
                                            <div className="relative w-10 h-10 bg-white/95 backdrop-blur hover:bg-orange-600 rounded-full shadow-lg flex items-center justify-center text-orange-600 hover:text-white font-bold transition-all border-2 border-orange-500 hover:scale-110 z-10">
                                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                                    <path fillRule="evenodd" d="M10 2a4 4 0 00-4 4v1H5a1 1 0 00-.994.89l-1 9A1 1 0 004 18h12a1 1 0 00.994-1.11l-1-9A1 1 0 0015 7h-1V6a4 4 0 00-4-4zm2 5V6a2 2 0 10-4 0v1h4zm-6 3a1 1 0 112 0 1 1 0 01-2 0zm7-1a1 1 0 100 2 1 1 0 000-2z" clipRule="evenodd" />
                                                </svg>
                                            </div>
                                        </div>

                                        {/* Enhanced Tooltip Label (Always visible or on hover, here refined for visibility) */}
                                        <div className="mt-2 bg-black/80 backdrop-blur-md text-white text-xs rounded-lg px-3 py-1.5 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none text-center shadow-xl transform translate-y-1 group-hover:translate-y-0 transition-transform">
                                            <div className="font-bold whitespace-nowrap">{p.name}</div>
                                            <div className="flex items-center justify-center gap-1 mt-0.5 text-orange-300">
                                                <span>{p.retailer}</span>
                                                <span>•</span>
                                                <span className="font-bold">${p.price}</span>
                                            </div>
                                        </div>
                                    </button>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
          )
        )}
        
        {/* View Toggle */}
        <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 flex bg-black/50 backdrop-blur-md rounded-full p-1 z-30 pointer-events-auto">
            <button 
                onClick={() => setViewMode('slider')}
                className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all ${viewMode === 'slider' ? 'bg-white text-black' : 'text-white hover:bg-white/10'}`}
            >
                Compare
            </button>
            <button 
                onClick={() => setViewMode('after')}
                className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all ${viewMode === 'after' ? 'bg-white text-black' : 'text-white hover:bg-white/10'}`}
            >
                Result
            </button>
        </div>
      </div>

      {/* Product List Grid */}
      <div className="px-6 py-8 max-w-7xl mx-auto relative">
        <div className="flex items-center justify-between mb-6">
             <div>
                <h2 className="text-xl font-bold text-slate-900">Shop the Look</h2>
                <p className="text-sm text-slate-500">Curated items from top retailers like Wayfair, Amazon, IKEA, & more</p>
             </div>
             {products.length > 0 && (
                 <Button onClick={handleAddAllToCart} className="text-sm py-2 px-4">
                     Add All to Cart
                 </Button>
             )}
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {products.map(product => (
                <div key={product.id} className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden group flex flex-col cursor-pointer hover:shadow-lg transition-all" onClick={() => handleProductAction(product)}>
                    <div className="relative aspect-square bg-slate-100 overflow-hidden">
                        <img src={product.image_url} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"/>
                        {/* Retailer Badge on Image */}
                        <div className="absolute top-2 left-2 bg-white/90 backdrop-blur px-2 py-0.5 rounded text-[10px] font-bold text-slate-800 uppercase tracking-wide shadow-sm">
                            {product.retailer}
                        </div>
                        <button 
                            className="absolute bottom-3 right-3 bg-white p-2 rounded-full shadow-md text-orange-600 hover:bg-orange-600 hover:text-white transition-colors"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                            </svg>
                        </button>
                    </div>
                    <div className="p-4 flex-1 flex flex-col">
                        <h3 className="text-sm font-bold text-slate-900 line-clamp-2 mb-2">{product.name}</h3>
                        <div className="mt-auto flex justify-between items-center">
                            <p className="text-lg font-bold text-slate-900">${product.price.toFixed(2)}</p>
                            <span className="text-xs text-orange-600 font-medium bg-orange-50 px-2 py-1 rounded-md">Shop Now</span>
                        </div>
                    </div>
                </div>
            ))}
        </div>
      </div>

      {/* Regeneration Modal */}
      {showRegenerateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => !regenerating && setShowRegenerateModal(false)}></div>
            <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl relative z-10 p-6 animate-fade-in-up">
                {regenerating ? (
                   <div className="flex flex-col items-center justify-center py-8">
                       <svg className="animate-spin h-10 w-10 text-orange-600 mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                           <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                           <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                       </svg>
                       <h3 className="text-lg font-bold text-slate-900">Redesigning...</h3>
                       <p className="text-slate-500 text-sm text-center mt-2">Applying your feedback to create a new look.</p>
                   </div>
                ) : (
                   <>
                    <h3 className="text-xl font-bold text-slate-900 mb-2">Refine Design</h3>
                    <p className="text-slate-500 text-sm mb-4">What changes would you like to see in the next version?</p>
                    
                    <textarea 
                        value={regenerationPrompt}
                        onChange={(e) => setRegenerationPrompt(e.target.value)}
                        placeholder="e.g. Change the sofa to navy blue velvet, make the lighting warmer, add a large plant..."
                        className="w-full p-4 border border-slate-300 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none h-32 resize-none text-slate-700 bg-slate-50 mb-6"
                    ></textarea>

                    <div className="flex gap-3 justify-end">
                        <Button variant="ghost" onClick={() => setShowRegenerateModal(false)}>
                            Cancel
                        </Button>
                        <Button onClick={handleConfirmRegenerate}>
                            Generate Update
                        </Button>
                    </div>
                   </>
                )}
            </div>
        </div>
      )}

      {/* Guest Sign-In Prompt Modal */}
      {showGuestOverlay && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setShowGuestOverlay(false)}></div>
            <div className="bg-white w-full max-w-sm p-6 rounded-2xl shadow-2xl relative animate-fade-in-up text-center">
                <button 
                    onClick={() => setShowGuestOverlay(false)}
                    className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 p-2"
                >
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
                
                <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4 text-orange-600">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                    </svg>
                </div>
                
                <h3 className="text-xl font-bold text-slate-900 mb-2">
                    {guestModalMode === 'limit' ? 'Are you enjoying the app?' : 'Want to shop this look?'}
                </h3>
                <p className="text-slate-500 mb-6 text-sm">
                    {guestModalMode === 'limit' 
                        ? 'You have reached the free limit for redesigns. Create a free account to continue designing without limits!' 
                        : 'Create a free account to view product details, save designs, and purchase items.'}
                </p>
                
                <div className="space-y-3">
                    <Button onClick={onAuthTrigger} className="w-full">
                        Sign In / Sign Up
                    </Button>
                    <Button variant="ghost" onClick={() => setShowGuestOverlay(false)} className="w-full text-slate-500">
                        Continue as Guest
                    </Button>
                </div>
            </div>
        </div>
      )}

      {/* Product Popup Modal */}
      {selectedProduct && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
            <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setSelectedProduct(null)}></div>
            <div className="bg-white w-full max-w-lg p-6 rounded-t-2xl sm:rounded-2xl shadow-2xl relative animate-fade-in-up m-0 sm:m-4">
                <button onClick={() => setSelectedProduct(null)} className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 p-2">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
                
                <div className="flex flex-col sm:flex-row gap-6">
                    <img src={selectedProduct.image_url} alt={selectedProduct.name} className="w-full sm:w-1/3 h-48 sm:h-auto rounded-xl object-cover bg-slate-100"/>
                    <div className="flex-1">
                        <div className="mb-4">
                             <p className="text-sm text-slate-500 font-bold uppercase tracking-wide">{selectedProduct.retailer}</p>
                            <h3 className="text-2xl font-bold text-slate-900 leading-tight mb-2">{selectedProduct.name}</h3>
                            <p className="text-3xl font-bold text-orange-600">${selectedProduct.price.toFixed(2)}</p>
                        </div>
                        
                        <div className="space-y-2 mb-6">
                            <div className="flex items-center gap-2 text-sm text-slate-600">
                                <span className="w-4 h-4 rounded-full bg-slate-200"></span>
                                <span>{selectedProduct.category}</span>
                            </div>
                            <div className="flex items-center gap-2 text-sm text-slate-600">
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" /></svg>
                                <span>{selectedProduct.dimensions}</span>
                            </div>
                        </div>

                        {/* Quantity Selector */}
                        <div className="mb-6">
                            <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Quantity</label>
                            <div className="flex items-center gap-4">
                                <button 
                                    onClick={() => setSelectedQuantity(Math.max(1, selectedQuantity - 1))}
                                    className="w-10 h-10 rounded-full border border-slate-200 flex items-center justify-center hover:bg-slate-50 text-slate-600"
                                >
                                    -
                                </button>
                                <span className="text-xl font-bold text-slate-900 w-8 text-center">{selectedQuantity}</span>
                                <button 
                                    onClick={() => setSelectedQuantity(selectedQuantity + 1)}
                                    className="w-10 h-10 rounded-full border border-slate-200 flex items-center justify-center hover:bg-slate-50 text-slate-600"
                                >
                                    +
                                </button>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <button
                                onClick={() => setShowAR(true)}
                                className="col-span-2 flex items-center justify-center gap-2 bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-bold py-3 rounded-xl shadow-md hover:shadow-lg transition-all"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 10l-2 1m0 0l-2-1m2 1v2.5M20 7l-2 1m2-1l-2-1m2 1v2.5M14 4l-2-1-2 1M4 7l2-1M4 7l2 1M4 7v2.5M12 21l-2-1m2 1l2-1m-2 1v-2.5M6 18l-2-1v-2.5M18 18l2-1v-2.5" />
                                </svg>
                                View in AR
                            </button>

                            <Button 
                                onClick={() => {
                                    if (isGuest) {
                                        onAuthTrigger?.();
                                    } else {
                                        onAddToCart(selectedProduct, selectedQuantity);
                                        setSelectedProduct(null);
                                    }
                                }} 
                                className="w-full"
                            >
                                {isGuest ? 'Sign in to Add' : 'Add to Cart'}
                            </Button>
                            
                            <a 
                                href={selectedProduct.affiliate_link} 
                                target="_blank" 
                                rel="noreferrer" 
                                className="flex items-center justify-center px-4 py-3 rounded-xl font-bold border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors"
                            >
                                Details
                            </a>
                        </div>
                    </div>
                </div>
            </div>
        </div>
      )}
    </div>
  );
};

export default DesignResult;