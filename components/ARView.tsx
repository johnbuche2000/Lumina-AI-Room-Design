import React, { useEffect, useRef, useState } from 'react';
import { Product } from '../types';
import Button from './Button';

// Workaround for TypeScript error: Property 'model-viewer' does not exist on type 'JSX.IntrinsicElements'.
// We cast the tag name to any to bypass the intrinsic element check.
const ModelViewer = 'model-viewer' as any;

interface ARViewProps {
  product: Product;
  onClose: () => void;
}

const ARView: React.FC<ARViewProps> = ({ product, onClose }) => {
  const [error, setError] = useState<string>('');
  const [arSupported, setArSupported] = useState(true);

  // Fallback 2D manipulation state
  const [position, setPosition] = useState({ x: 50, y: 50 });
  const [scale, setScale] = useState(1);
  const isDragging = useRef(false);
  const dragStart = useRef({ x: 0, y: 0 });
  const startPos = useRef({ x: 0, y: 0 });

  // If 3D model exists, we prefer the model-viewer
  const has3D = !!product.model_3d_url;

  useEffect(() => {
    // If using 2D fallback (no model), we initialize the camera manually
    if (!has3D) {
        let stream: MediaStream | null = null;
        const videoElement = document.getElementById('bg-video') as HTMLVideoElement;

        const startCamera = async () => {
        try {
            stream = await navigator.mediaDevices.getUserMedia({
            video: { 
                facingMode: 'environment',
                width: { ideal: 1920 },
                height: { ideal: 1080 } 
            }
            });
            if (videoElement) {
                videoElement.srcObject = stream;
            }
        } catch (err) {
            console.error("Camera error:", err);
            setError("Could not access camera. Please check permissions.");
        }
        };
        startCamera();
        return () => {
            if (stream) stream.getTracks().forEach(track => track.stop());
        };
    }
  }, [has3D]);

  const handlePointerDown = (e: React.PointerEvent) => {
    if (has3D) return; // model-viewer handles its own interactions
    isDragging.current = true;
    dragStart.current = { x: e.clientX, y: e.clientY };
    startPos.current = { ...position };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (has3D || !isDragging.current) return;

    const dx = e.clientX - dragStart.current.x;
    const dy = e.clientY - dragStart.current.y;

    const xDelta = (dx / window.innerWidth) * 100;
    const yDelta = (dy / window.innerHeight) * 100;

    setPosition({
      x: Math.max(0, Math.min(100, startPos.current.x + xDelta)),
      y: Math.max(0, Math.min(100, startPos.current.y + yDelta))
    });
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    isDragging.current = false;
    e.currentTarget.releasePointerCapture(e.pointerId);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black overflow-hidden">
      {/* Close Button UI */}
      <div className="absolute top-0 left-0 w-full p-4 z-20 flex justify-between items-start pointer-events-none">
        <button onClick={onClose} className="pointer-events-auto p-2 bg-black/40 text-white rounded-full hover:bg-black/60 backdrop-blur-md">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
        <div className="text-white text-sm bg-black/40 px-3 py-1 rounded-full backdrop-blur-md">
           {has3D ? 'Tap to place • Pinch to scale' : 'Drag to move • Slider to scale'}
        </div>
      </div>

      {has3D ? (
        // 3D Mode using Google's model-viewer
        <div className="w-full h-full bg-gray-800">
            <ModelViewer
                src={product.model_3d_url}
                ios-src="" // Would add USDZ here for iOS specific AR
                alt={product.name}
                ar
                ar-modes="webxr scene-viewer quick-look"
                camera-controls
                auto-rotate
                shadow-intensity="1"
                style={{ width: '100%', height: '100%' }}
            >
                <div slot="ar-button" className="absolute bottom-8 left-1/2 transform -translate-x-1/2 bg-white text-orange-600 px-6 py-3 rounded-full font-bold shadow-lg flex items-center gap-2 cursor-pointer hover:scale-105 transition-transform">
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 10l-2 1m0 0l-2-1m2 1v2.5M20 7l-2 1m2-1l-2-1m2 1v2.5M14 4l-2-1-2 1M4 7l2-1M4 7l2 1M4 7v2.5M12 21l-2-1m2 1l2-1m-2 1v-2.5M6 18l-2-1v-2.5M18 18l2-1v-2.5" /></svg>
                    Start AR Session
                </div>
            </ModelViewer>
            
            {/* Fallback info */}
            <div className="absolute bottom-24 left-0 w-full text-center pointer-events-none">
                <p className="text-white/70 text-xs">Powered by Wayfair 3D Assets</p>
            </div>
        </div>
      ) : (
        // 2D Fallback Mode
        <>
            <video
                id="bg-video"
                autoPlay
                playsInline
                muted
                className="absolute top-0 left-0 w-full h-full object-cover"
            />
            {/* 2D Object */}
            <div 
                className="absolute touch-none cursor-move select-none"
                style={{
                left: `${position.x}%`,
                top: `${position.y}%`,
                transform: `translate(-50%, -50%) scale(${scale})`,
                width: '200px', 
                }}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
            >
                <img 
                src={product.image_url} 
                alt={product.name} 
                className="w-full h-auto drop-shadow-2xl pointer-events-none"
                draggable={false}
                />
                <div className="w-full h-4 bg-black/30 blur-md rounded-[100%] absolute -bottom-2 left-0 transform scale-x-75"></div>
            </div>

             {/* Controls for 2D */}
            <div className="absolute bottom-8 left-0 w-full px-8 pointer-events-auto flex flex-col gap-2 items-center">
                <label className="text-white text-xs font-bold shadow-sm">Size (2D Preview)</label>
                <input 
                type="range" 
                min="0.5" 
                max="2" 
                step="0.1" 
                value={scale} 
                onChange={(e) => setScale(parseFloat(e.target.value))}
                className="w-full max-w-xs accent-orange-500"
                />
            </div>
        </>
      )}

      {error && (
        <div className="absolute inset-0 z-50 bg-black flex flex-col items-center justify-center text-white p-6 text-center">
            <p className="mb-4 text-red-400">{error}</p>
            <Button onClick={onClose} variant="secondary">Close</Button>
        </div>
      )}
    </div>
  );
};

export default ARView;