import React, { useState, useRef, useEffect } from 'react';
import { DesignRequest } from '../types';
import { ROOM_CATEGORIES, BUDGET_RANGES } from '../constants';
import Button from '../components/Button';
import { analyzeRoom, removeItemsFromImage } from '../services/geminiService';

const STYLE_OPTIONS = [
  { name: 'Modern', img: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=800&q=80' },
  { name: 'Minimalist', img: 'https://images.unsplash.com/photo-1493809842364-78817add7ffb?auto=format&fit=crop&w=800&q=80' },
  { name: 'Industrial', img: 'https://images.unsplash.com/photo-1615529182904-14819c35db37?auto=format&fit=crop&w=800&q=80' },
  { name: 'Scandinavian', img: 'https://images.unsplash.com/photo-1594026112284-02bb6f3352fe?auto=format&fit=crop&w=800&q=80' },
  { name: 'Bohemian', img: 'https://images.unsplash.com/photo-1583847268964-b28dc8f51f92?auto=format&fit=crop&w=800&q=80' },
  { name: 'Mid-Century', img: 'https://images.unsplash.com/photo-1567016432779-094069958ea5?auto=format&fit=crop&w=800&q=80' },
  { name: 'Coastal', img: 'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=800&q=80' },
  { name: 'Farmhouse', img: 'https://images.unsplash.com/photo-1554995207-c18c203602cb?auto=format&fit=crop&w=800&q=80' },
  { name: 'Contemporary', img: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=800&q=80' },
  { name: 'Japanese', img: 'https://images.unsplash.com/photo-1599619351208-3e6c839d6828?auto=format&fit=crop&w=800&q=80' },
  { name: 'Traditional', img: 'https://images.unsplash.com/photo-1507089947368-19c1da9775ae?auto=format&fit=crop&w=800&q=80' },
  { name: 'Art Deco', img: 'https://images.unsplash.com/photo-1615873968403-89e068629265?auto=format&fit=crop&w=800&q=80' },
];

interface RoomCaptureProps {
  onNext: (req: DesignRequest) => void;
  onBack: () => void;
}

const RoomCapture: React.FC<RoomCaptureProps> = ({ onNext, onBack }) => {
  const [image, setImage] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<string>('');
  const [step, setStep] = useState(1);
  
  // AR Scanning State
  const [isScanning, setIsScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);
  const [isReviewingScan, setIsReviewingScan] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  // Magic Erase State
  const [isEraserMode, setIsEraserMode] = useState(false);
  const [isDrawing, setIsDrawing] = useState(false);
  const [erasing, setErasing] = useState(false);
  const eraserCanvasRef = useRef<HTMLCanvasElement>(null);

  // Form State
  const [roomType, setRoomType] = useState(ROOM_CATEGORIES['Indoor'][0]);
  const [style, setStyle] = useState(STYLE_OPTIONS[0].name);
  const [budget, setBudget] = useState(BUDGET_RANGES[1]);
  const [constraints, setConstraints] = useState<string[]>([]);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Handle AR Scanning Progress
  useEffect(() => {
    let interval: any;
    if (isScanning && scanProgress < 100) {
       interval = setInterval(() => {
          setScanProgress(prev => {
             if (prev >= 100) {
                 clearInterval(interval);
                 return 100;
             }
             // SLOWER SCAN: Significantly reduced increment for realism
             // Was: Math.random() * 2 + 0.5
             // Now: Math.random() * 0.3 + 0.1 (Takes ~10-15 seconds)
             const increment = Math.random() * 0.3 + 0.1;
             return Math.min(prev + increment, 100);
          });
       }, 50); 
    } else if (scanProgress >= 100 && isScanning) {
        // Capture immediately when done, but don't advance step automatically
        captureScan(true); 
    }
    return () => clearInterval(interval);
  }, [isScanning, scanProgress]);

  // Handle Canvas Init for Eraser
  useEffect(() => {
    if (isEraserMode && eraserCanvasRef.current && image) {
        const canvas = eraserCanvasRef.current;
        const ctx = canvas.getContext('2d');
        const img = new Image();
        img.src = image;
        img.onload = () => {
            // Match canvas size to display size or image size
            canvas.width = img.width;
            canvas.height = img.height;
            ctx?.drawImage(img, 0, 0);
        };
    }
  }, [isEraserMode, image]);

  const startLiDARScan = async () => {
    setIsScanning(true);
    setScanProgress(0);
    setIsReviewingScan(false);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { 
            facingMode: 'environment',
            width: { ideal: 1920 },
            height: { ideal: 1080 }
        } 
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error("Camera error:", err);
      setIsScanning(false);
      alert("Could not access camera for AR scanning. Please check permissions or upload a photo instead.");
    }
  };

  const stopScanning = () => {
      const stream = videoRef.current?.srcObject as MediaStream;
      stream?.getTracks().forEach(t => t.stop());
      setIsScanning(false);
      // Don't reset progress here so we can show "Scan Complete"
  };

  const captureScan = async (isReview = false) => {
      if (videoRef.current && canvasRef.current) {
          const video = videoRef.current;
          const canvas = canvasRef.current;
          canvas.width = video.videoWidth;
          canvas.height = video.videoHeight;
          const ctx = canvas.getContext('2d');
          
          if (ctx) {
             // Draw video frame
             ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
             const base64 = canvas.toDataURL('image/jpeg');
             
             stopScanning();
             setImage(base64);

             if (isReview) {
                 // Go to in-scan review mode
                 setIsReviewingScan(true);
             } else {
                 // Direct processing (legacy path)
                 processImage(base64);
             }
          }
      }
  };

  const confirmScan = async () => {
      setIsReviewingScan(false);
      if (image) {
          processImage(image);
      }
  };

  const retakeScan = () => {
      setIsReviewingScan(false);
      setImage(null);
      startLiDARScan();
  };

  const processImage = async (base64: string) => {
    setAnalyzing(true);
    const result = await analyzeRoom(base64.split(',')[1]);
    setAnalysis(result);
    setAnalyzing(false);
    setStep(2);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64 = reader.result as string;
        setImage(base64);
        processImage(base64);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleBack = () => {
    if (step === 2) {
      setStep(1);
      setImage(null);
      setIsReviewingScan(false);
    } else {
      onBack();
    }
  };

  const toggleConstraint = (c: string) => {
    setConstraints(prev => 
      prev.includes(c) ? prev.filter(i => i !== c) : [...prev, c]
    );
  };

  const handleGenerate = () => {
    if (image) {
      onNext({
        originalImage: image,
        roomType,
        style,
        budget,
        constraints
      });
    }
  };

  // --- Drawing Logic ---
  const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
    setIsDrawing(true);
    draw(e);
  };

  const stopDrawing = () => {
    setIsDrawing(false);
    const ctx = eraserCanvasRef.current?.getContext('2d');
    ctx?.beginPath(); // Reset path
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing && e.type !== 'mousedown' && e.type !== 'touchstart') return;
    
    const canvas = eraserCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Get coordinates relative to canvas
    const rect = canvas.getBoundingClientRect();
    let clientX, clientY;
    
    if ('touches' in e) {
        clientX = e.touches[0].clientX;
        clientY = e.touches[0].clientY;
    } else {
        clientX = (e as React.MouseEvent).clientX;
        clientY = (e as React.MouseEvent).clientY;
    }

    const x = (clientX - rect.left) * (canvas.width / rect.width);
    const y = (clientY - rect.top) * (canvas.height / rect.height);

    ctx.lineWidth = Math.max(20, canvas.width / 20); // Dynamic brush size based on resolution
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = 'rgba(255, 0, 0, 0.6)'; // Semi-transparent red
    
    // Draw logic
    if (e.type === 'mousedown' || e.type === 'touchstart') {
        ctx.beginPath();
        ctx.moveTo(x, y);
    } else {
        ctx.lineTo(x, y);
        ctx.stroke();
    }
  };

  const handleApplyErase = async () => {
    if (!eraserCanvasRef.current) return;
    
    setErasing(true);
    // Get the image with red scribbles on it
    const markedImage = eraserCanvasRef.current.toDataURL('image/jpeg');
    
    // Send to AI to remove marked items
    const newImage = await removeItemsFromImage(markedImage);
    
    setImage(newImage);
    setErasing(false);
    setIsEraserMode(false);
  };

  return (
    <div className="pb-24 pt-20 px-4 max-w-2xl mx-auto min-h-[60vh]">
      {/* Hidden Canvas for Capture */}
      <canvas ref={canvasRef} className="hidden" />

      {/* AR Scanning Overlay */}
      {isScanning && (
          <div className="fixed inset-0 z-50 bg-black flex flex-col items-center justify-center overflow-hidden">
              <video 
                  ref={videoRef} 
                  autoPlay 
                  playsInline 
                  muted 
                  className="absolute inset-0 w-full h-full object-cover"
              />
              
              {/* LiDAR Mesh Overlay Simulation */}
              <div className="absolute inset-0 pointer-events-none opacity-40 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] bg-repeat animate-pulse"></div>
              
              {/* Scanning Grid Animation */}
              <div className="absolute inset-0 pointer-events-none border-[20px] border-orange-500/30 rounded-3xl m-4 relative overflow-hidden">
                 <div className="absolute top-0 left-0 w-full h-2 bg-orange-400 shadow-[0_0_20px_rgba(251,146,60,0.8)] animate-[scan_3s_ease-in-out_infinite]"></div>
              </div>

              <div className="absolute bottom-12 w-full px-8 z-10 space-y-4">
                  <div className="flex justify-between text-white text-xs font-bold uppercase tracking-widest mb-1">
                      <span>Scanning Room Geometry...</span>
                      <span>{Math.floor(scanProgress)}%</span>
                  </div>
                  <div className="h-2 bg-gray-700 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-orange-500 transition-all duration-100 ease-out"
                        style={{ width: `${scanProgress}%` }}
                      ></div>
                  </div>
                  <div className="flex justify-center mt-4">
                      <button 
                        onClick={stopScanning}
                        className="bg-white/20 backdrop-blur-md border border-white/30 text-white px-6 py-2 rounded-full font-medium hover:bg-white/30 transition-colors"
                      >
                          Cancel Scan
                      </button>
                  </div>
              </div>

              {/* AR Points Simulation */}
              <div className="absolute inset-0 pointer-events-none">
                  {[...Array(20)].map((_, i) => (
                      <div 
                        key={i}
                        className="absolute w-1 h-1 bg-green-400 rounded-full animate-ping"
                        style={{
                            top: `${Math.random() * 100}%`,
                            left: `${Math.random() * 100}%`,
                            animationDuration: `${Math.random() * 2 + 1}s`,
                            animationDelay: `${Math.random()}s`
                        }}
                      ></div>
                  ))}
              </div>
          </div>
      )}

      {/* Post-Scan Review Mode (In-Context) */}
      {isReviewingScan && image && !isEraserMode && (
         <div className="fixed inset-0 z-50 bg-black flex flex-col items-center justify-center">
             <div className="relative w-full h-full max-w-4xl max-h-[80vh] flex flex-col">
                 <img src={image} className="w-full h-full object-contain" alt="Scan Review" />
                 
                 {/* Review Controls */}
                 <div className="absolute bottom-0 left-0 w-full p-6 bg-gradient-to-t from-black/90 to-transparent flex flex-col gap-4">
                    <div className="flex items-center justify-between text-white mb-2">
                        <h3 className="font-bold text-lg">Scan Complete</h3>
                        <span className="bg-green-500 text-xs px-2 py-1 rounded font-bold uppercase">LiDAR Data Captured</span>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-3">
                        <button 
                            onClick={retakeScan}
                            className="bg-white/20 backdrop-blur border border-white/30 text-white py-3 rounded-xl font-medium"
                        >
                            Retake
                        </button>
                        <button 
                            onClick={confirmScan}
                            className="bg-orange-600 text-white py-3 rounded-xl font-bold shadow-lg shadow-orange-900/50"
                        >
                            Use Scan
                        </button>
                    </div>
                    <button 
                        onClick={() => setIsEraserMode(true)}
                        className="w-full bg-slate-800/80 backdrop-blur border border-slate-600 text-white py-3 rounded-xl font-medium flex items-center justify-center gap-2 hover:bg-slate-700 transition-colors"
                    >
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                           <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                        Magic Erase Objects
                    </button>
                 </div>
             </div>
         </div>
      )}

      {/* Magic Eraser Overlay */}
      {isEraserMode && image && (
          <div className="fixed inset-0 z-[60] bg-black/90 flex flex-col items-center justify-center p-4">
              <div className="relative w-full max-w-4xl max-h-[70vh] aspect-[4/3] bg-black rounded-lg overflow-hidden shadow-2xl ring-1 ring-white/20">
                  <canvas 
                    ref={eraserCanvasRef}
                    className="w-full h-full object-contain touch-none cursor-crosshair"
                    onMouseDown={startDrawing}
                    onMouseUp={stopDrawing}
                    onMouseMove={draw}
                    onMouseLeave={stopDrawing}
                    onTouchStart={startDrawing}
                    onTouchEnd={stopDrawing}
                    onTouchMove={draw}
                  />
                  {erasing && (
                      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm flex flex-col items-center justify-center">
                          <svg className="animate-spin h-12 w-12 text-white mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                          </svg>
                          <p className="text-white font-bold text-lg">Magic Eraser working...</p>
                      </div>
                  )}
              </div>
              
              <div className="mt-6 flex flex-col items-center gap-4 w-full max-w-md">
                   <div className="text-white text-center">
                       <h3 className="text-xl font-bold">Magic Eraser</h3>
                       <p className="text-sm text-slate-400">Draw over items you want to remove.</p>
                   </div>
                   <div className="flex gap-4 w-full">
                       <Button 
                         variant="secondary" 
                         onClick={() => setIsEraserMode(false)} // Return to review mode
                         disabled={erasing}
                         className="flex-1"
                       >
                           Done
                       </Button>
                       <Button 
                         variant="primary" 
                         onClick={handleApplyErase}
                         disabled={erasing}
                         className="flex-1 bg-red-600 hover:bg-red-700 shadow-red-900/20"
                       >
                           Erase Selected
                       </Button>
                   </div>
              </div>
          </div>
      )}

      <div className="flex items-center gap-4 mb-6">
          <button 
            onClick={handleBack} 
            className="p-2 -ml-2 rounded-full text-slate-500 hover:text-orange-600 hover:bg-orange-50 transition-all"
          >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
          </button>
          <h2 className="text-3xl font-bold text-slate-900">
            {step === 1 ? 'Capture your space' : 'Define your vision'}
          </h2>
      </div>

      {step === 1 && (
        <div className="space-y-6 relative">
          {analyzing && (
              <div className="absolute inset-0 z-20 bg-white/90 backdrop-blur-sm flex flex-col items-center justify-center rounded-3xl h-full border border-orange-100 shadow-xl">
                  <div className="relative w-24 h-24 mb-6">
                      <div className="absolute top-0 left-0 w-full h-full border-4 border-orange-200 rounded-full animate-ping"></div>
                      <div className="absolute top-0 left-0 w-full h-full border-4 border-orange-600 rounded-full animate-spin border-t-transparent"></div>
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 animate-pulse">Analyzing Room Structure...</h3>
                  <p className="text-slate-500 mt-2 text-sm max-w-xs text-center">Identifying walls, furniture layout, and architectural details.</p>
              </div>
          )}

          <div className={`grid grid-cols-1 md:grid-cols-2 gap-4 transition-opacity duration-300 ${analyzing ? 'opacity-20 pointer-events-none blur-sm' : ''}`}>
              <div 
                onClick={() => !analyzing && fileInputRef.current?.click()}
                className="border-2 border-dashed border-slate-300 rounded-3xl h-64 flex flex-col items-center justify-center bg-slate-50 hover:bg-orange-50 hover:border-orange-300 transition-all cursor-pointer group"
              >
                  <div className="w-14 h-14 bg-white rounded-full shadow-sm flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                  </div>
                  <p className="text-slate-600 font-medium">Upload Photo</p>
                  <p className="text-xs text-slate-400 mt-1">JPG or PNG</p>
              </div>

              <div 
                onClick={() => !analyzing && startLiDARScan()}
                className="border-2 border-orange-100 rounded-3xl h-64 flex flex-col items-center justify-center bg-orange-50/50 hover:bg-orange-50 hover:border-orange-300 transition-all cursor-pointer group relative overflow-hidden"
              >
                  <div className="absolute inset-0 bg-gradient-to-br from-orange-500/5 to-purple-500/5 pointer-events-none"></div>
                  <div className="w-14 h-14 bg-gradient-to-tr from-orange-500 to-pink-500 rounded-full shadow-lg shadow-orange-200 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform text-white">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 10l-2 1m0 0l-2-1m2 1v2.5M20 7l-2 1m2-1l-2-1m2 1v2.5M14 4l-2-1-2 1M4 7l2-1M4 7l2 1M4 7v2.5M12 21l-2-1m2 1l2-1m-2 1v-2.5M6 18l-2-1v-2.5M18 18l2-1v-2.5" />
                      </svg>
                  </div>
                  <p className="text-slate-800 font-bold">Start 3D LiDAR Scan</p>
                  <p className="text-xs text-slate-500 mt-1 text-center px-6">Generate a 3D depth map of your room using AR.</p>
              </div>
          </div>
          
          <input 
            type="file" 
            accept="image/*" 
            className="hidden" 
            ref={fileInputRef} 
            onChange={handleFileChange} 
          />
        </div>
      )}

      {step === 2 && (
        <div className="space-y-8 animate-fade-in-up">
           <div className="bg-orange-50 border border-orange-100 p-4 rounded-xl">
               <h3 className="text-xs font-bold uppercase text-orange-500 mb-1">AI Analysis</h3>
               <p className="text-sm text-orange-900">{analysis}</p>
           </div>
           
           {image && (
               <div className="h-48 rounded-2xl overflow-hidden shadow-sm relative group">
                   <img src={image} alt="Room Scan" className="w-full h-full object-cover" />
                   <div className="absolute top-2 right-2 flex gap-2">
                        <button 
                            onClick={() => setIsEraserMode(true)}
                            className="bg-white/90 hover:bg-white text-slate-800 hover:text-red-600 backdrop-blur px-3 py-1.5 rounded-lg shadow-sm text-xs font-bold flex items-center gap-1 transition-colors"
                        >
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                            Magic Erase
                        </button>
                   </div>
                   <div className="absolute bottom-2 right-2 bg-black/60 backdrop-blur text-white text-xs px-2 py-1 rounded-md flex items-center gap-1">
                       <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                       Scan Verified
                   </div>
               </div>
           )}

           <div className="space-y-4">
               <label className="block text-sm font-medium text-slate-700">Room Type</label>
               
               <div>
                   <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Indoor Spaces</p>
                   <div className="flex overflow-x-auto gap-2 no-scrollbar pb-2">
                       {ROOM_CATEGORIES['Indoor'].map(r => (
                           <button 
                             key={r}
                             onClick={() => setRoomType(r)}
                             className={`whitespace-nowrap px-4 py-2 rounded-full border text-sm font-medium transition-colors ${roomType === r ? 'bg-orange-600 text-white border-orange-600' : 'bg-white text-slate-600 border-slate-200 hover:border-orange-300'}`}
                           >
                               {r}
                           </button>
                       ))}
                   </div>
               </div>

               <div>
                   <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Outdoor & Exterior</p>
                   <div className="flex overflow-x-auto gap-2 no-scrollbar pb-2">
                       {ROOM_CATEGORIES['Outdoor'].map(r => (
                           <button 
                             key={r}
                             onClick={() => setRoomType(r)}
                             className={`whitespace-nowrap px-4 py-2 rounded-full border text-sm font-medium transition-colors ${roomType === r ? 'bg-orange-600 text-white border-orange-600' : 'bg-white text-slate-600 border-slate-200 hover:border-orange-300'}`}
                           >
                               {r}
                           </button>
                       ))}
                   </div>
               </div>
           </div>

           <div className="space-y-4">
               <label className="block text-sm font-medium text-slate-700">Select Style</label>
               <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                   {STYLE_OPTIONS.map(s => (
                       <button 
                         key={s.name}
                         onClick={() => setStyle(s.name)}
                         className={`relative h-28 rounded-xl overflow-hidden group border transition-all ${style === s.name ? 'ring-2 ring-orange-600 border-transparent' : 'border-slate-200 hover:border-orange-500'}`}
                       >
                           <img 
                            src={s.img} 
                            alt={s.name} 
                            className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                           />
                           <div className={`absolute inset-0 transition-colors ${style === s.name ? 'bg-black/40' : 'bg-black/50 group-hover:bg-black/40'}`}></div>
                           <span className="absolute inset-0 flex items-center justify-center text-white font-bold text-lg drop-shadow-md">
                               {s.name}
                           </span>
                           {style === s.name && (
                               <div className="absolute top-2 right-2 bg-orange-600 rounded-full p-1 shadow-sm">
                                   <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 text-white" viewBox="0 0 20 20" fill="currentColor">
                                       <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                   </svg>
                               </div>
                           )}
                       </button>
                   ))}
               </div>
           </div>

           <div className="space-y-4">
               <label className="block text-sm font-medium text-slate-700">Budget</label>
               <select 
                 value={budget} 
                 onChange={(e) => setBudget(e.target.value)}
                 className="w-full p-3 rounded-xl border border-slate-200 bg-white focus:ring-2 focus:ring-orange-500 outline-none"
               >
                   {BUDGET_RANGES.map(b => (
                       <option key={b} value={b}>{b}</option>
                   ))}
               </select>
           </div>

           <div className="space-y-2">
               <label className="block text-sm font-medium text-slate-700">Constraints (Optional)</label>
               <div className="flex flex-wrap gap-2">
                   {['Keep Flooring', 'Renter Friendly', 'Keep Sofa', 'Brighter Lighting', 'Kid Friendly'].map(c => (
                       <button 
                         key={c}
                         onClick={() => toggleConstraint(c)}
                         className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide border transition-colors ${constraints.includes(c) ? 'bg-slate-800 text-white border-slate-800' : 'bg-white text-slate-500 border-slate-200'}`}
                       >
                           {c}
                       </button>
                   ))}
               </div>
           </div>

           <Button onClick={handleGenerate} className="w-full mt-8 shadow-lg shadow-orange-200">
               Generate Designs
           </Button>
        </div>
      )}
    </div>
  );
};

export default RoomCapture;