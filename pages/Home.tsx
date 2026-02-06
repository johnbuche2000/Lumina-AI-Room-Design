import React, { useState } from 'react';
import Button from '../components/Button';

interface HomeProps {
  onStartDesign: () => void;
}

const Home: React.FC<HomeProps> = ({ onStartDesign }) => {
  const [isPlaying, setIsPlaying] = useState(false);

  return (
    <div className="pt-20 pb-24 min-h-screen bg-slate-50">
      
      {/* Hero Section */}
      <section className="px-6 mb-8 text-center max-w-4xl mx-auto animate-fade-in-up">
        <h1 className="text-4xl md:text-6xl font-extrabold text-slate-900 mb-6 tracking-tight">
          Transform your space <span className="text-orange-600">instantly.</span>
        </h1>
        <p className="text-lg md:text-xl text-slate-600 mb-8 max-w-2xl mx-auto">
          Capture your room, redesign with AI, and shop the look in seconds. Experience the future of interior design.
        </p>
        <div className="flex justify-center">
            <Button onClick={onStartDesign} className="text-lg px-8 py-4 shadow-xl shadow-orange-200 hover:scale-105 transition-transform">
            Start Designing Now
            </Button>
        </div>
      </section>

      {/* Demo Video Section */}
      <section className="px-4 mb-20 max-w-5xl mx-auto">
        <div className="bg-black rounded-3xl overflow-hidden shadow-2xl aspect-video relative group">
            {isPlaying ? (
                <video 
                    width="100%" 
                    height="100%" 
                    controls 
                    autoPlay 
                    playsInline
                    className="w-full h-full object-cover"
                >
                    {/* Primary Source: Local 'attached' video file */}
                    <source src="/demo.mp4" type="video/mp4" />
                    
                    {/* Fallback Source: Stock video to prevent broken UI if file is missing */}
                    <source src="https://assets.mixkit.co/videos/preview/mixkit-modern-living-room-with-a-couch-and-a-table-4663-large.mp4" type="video/mp4" />
                    
                    Your browser does not support the video tag.
                </video>
            ) : (
                <div className="absolute inset-0 bg-slate-900 flex flex-col items-center justify-center text-white p-8 text-center bg-[url('https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1600&q=80')] bg-cover bg-center">
                    <div className="absolute inset-0 bg-black/60 backdrop-blur-[2px]"></div>
                    
                    <div className="relative z-10 flex flex-col items-center max-w-lg">
                        <button 
                            onClick={() => setIsPlaying(true)}
                            className="w-20 h-20 bg-white/20 hover:bg-white/30 backdrop-blur-md rounded-full flex items-center justify-center mb-6 transition-all hover:scale-110 group-hover:bg-orange-600/90"
                        >
                            <svg className="w-8 h-8 text-white ml-1" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z" /></svg>
                        </button>
                        <h3 className="text-2xl font-bold mb-2">Watch the Experience</h3>
                        <p className="text-slate-300">See how AI transforms a photo into a shoppable dream room in seconds.</p>
                    </div>
                </div>
            )}
        </div>
      </section>

      {/* Reviews */}
      <section className="px-6 mb-12 max-w-7xl mx-auto">
        <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-slate-900">Loved by Homeowners</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
                { 
                  name: "Sarah J.", 
                  role: "Homeowner", 
                  text: "I couldn't visualize how a sectional would fit in my small apartment. Lumina showed me instantly and I bought the exact couch!", 
                  stars: 5,
                  image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80"
                },
                { 
                  name: "Mike T.", 
                  role: "Renter", 
                  text: "Best app for renters. I found so many renter-friendly hacks and furniture pieces that didn't damage my walls.", 
                  stars: 5,
                  image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&q=80"
                },
                { 
                  name: "Elena R.", 
                  role: "Interior Enthusiast", 
                  text: "The AI is shockingly good. It kept my weird window placement but made the room look like a magazine cover.", 
                  stars: 4,
                  image: "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=150&q=80"
                }
            ].map((review, i) => (
                <div key={i} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex flex-col h-full">
                    <div className="flex text-orange-400 mb-4">
                        {[...Array(5)].map((_, si) => (
                            <svg key={si} className={`w-5 h-5 ${si < review.stars ? 'text-orange-400' : 'text-slate-200'}`} fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" /></svg>
                        ))}
                    </div>
                    <p className="text-slate-600 mb-6 italic flex-1">"{review.text}"</p>
                    <div className="flex items-center gap-3 mt-auto">
                        <img 
                          src={review.image} 
                          alt={review.name} 
                          className="w-12 h-12 rounded-full object-cover border-2 border-slate-100"
                        />
                        <div>
                            <p className="font-bold text-slate-900">{review.name}</p>
                            <p className="text-xs text-slate-500">{review.role}</p>
                        </div>
                    </div>
                </div>
            ))}
        </div>
      </section>

      {/* Value Props */}
      <section className="px-6 mb-20 max-w-7xl mx-auto">
        <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-slate-900">Why Lumina?</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 hover:shadow-lg transition-shadow">
                <div className="w-14 h-14 bg-blue-100 rounded-2xl flex items-center justify-center text-blue-600 mb-6">
                    <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.384-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" /></svg>
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-3">AI-Powered Redesign</h3>
                <p className="text-slate-600">Our advanced Gemini AI understands your room's geometry and completely reimagines it in any style you choose, preserving your walls and floors.</p>
            </div>
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 hover:shadow-lg transition-shadow">
                <div className="w-14 h-14 bg-purple-100 rounded-2xl flex items-center justify-center text-purple-600 mb-6">
                    <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" /></svg>
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-3">Instant Shopping</h3>
                <p className="text-slate-600">See something you like? Every item in your redesign is instantly identified and matched with real products from top retailers you can buy.</p>
            </div>
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 hover:shadow-lg transition-shadow">
                <div className="w-14 h-14 bg-green-100 rounded-2xl flex items-center justify-center text-green-600 mb-6">
                     <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 10l-2 1m0 0l-2-1m2 1v2.5M20 7l-2 1m2-1l-2-1m2 1v2.5M14 4l-2-1-2 1M4 7l2-1M4 7l2 1M4 7v2.5M12 21l-2-1m2 1l2-1m-2 1v-2.5M6 18l-2-1v-2.5M18 18l2-1v-2.5" /></svg>
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-3">AR Visualization</h3>
                <p className="text-slate-600">Use your camera and LiDAR to see how new furniture looks in your actual space before you spend a dime. No more guessing games.</p>
            </div>
        </div>
      </section>

    </div>
  );
};

export default Home;