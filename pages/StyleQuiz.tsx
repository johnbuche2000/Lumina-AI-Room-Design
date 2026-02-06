import React, { useState } from 'react';
import { UserPreferences } from '../types';

interface StyleQuizProps {
  onComplete: (prefs: UserPreferences) => void;
  onBack: () => void;
}

const COLOR_PALETTES = [
  { name: 'Warm Neutrals', colors: ['bg-[#F5F5DC]', 'bg-[#D2B48C]', 'bg-[#FFF8DC]'] },
  { name: 'Cool Neutrals', colors: ['bg-[#DCDCDC]', 'bg-[#708090]', 'bg-[#F0F8FF]'] },
  { name: 'Coastal Blues', colors: ['bg-[#B0E0E6]', 'bg-[#4682B4]', 'bg-[#F0FFFF]'] },
  { name: 'Forest Greens', colors: ['bg-[#228B22]', 'bg-[#556B2F]', 'bg-[#8FBC8F]'] },
  { name: 'Sunset Warmth', colors: ['bg-[#FF7F50]', 'bg-[#FFD700]', 'bg-[#FF4500]'] },
  { name: 'Midnight Modern', colors: ['bg-[#191970]', 'bg-[#2F4F4F]', 'bg-[#000000]'] },
  { name: 'Blush & Rose', colors: ['bg-[#FFC0CB]', 'bg-[#DB7093]', 'bg-[#FFF0F5]'] },
  { name: 'Elegant Monochrome', colors: ['bg-[#000000]', 'bg-[#808080]', 'bg-[#FFFFFF]'] },
  { name: 'Sage & Cream', colors: ['bg-[#9DC183]', 'bg-[#FFFDD0]', 'bg-[#F5FFFA]'] },
  { name: 'Terracotta Earth', colors: ['bg-[#E2725B]', 'bg-[#8B4513]', 'bg-[#D2691E]'] },
];

const FURNITURE_STYLES = [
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

const StyleQuiz: React.FC<StyleQuizProps> = ({ onComplete, onBack }) => {
  const [step, setStep] = useState(1);
  const [prefs, setPrefs] = useState<UserPreferences>({
    colorPalette: '',
    furnitureStyle: '',
    vibe: ''
  });

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1);
    } else {
      onBack();
    }
  };

  const handleSelection = (key: keyof UserPreferences, value: string) => {
    const newPrefs = { ...prefs, [key]: value };
    setPrefs(newPrefs);
    
    if (step < 3) {
      setStep(step + 1);
    } else {
      onComplete(newPrefs);
    }
  };

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <div className="space-y-6 animate-fade-in-up">
            <h2 className="text-2xl font-bold text-slate-900">What's your color vibe?</h2>
            <div className="grid grid-cols-2 gap-4">
              {COLOR_PALETTES.map((option) => (
                <button
                  key={option.name}
                  onClick={() => handleSelection('colorPalette', option.name)}
                  className="p-4 rounded-xl border border-slate-200 hover:border-orange-500 hover:shadow-md transition-all text-left bg-white"
                >
                  <div className="flex gap-2 mb-3">
                    {option.colors.map((c, i) => (
                      <div key={i} className={`w-8 h-8 rounded-full ${c} border border-slate-200 shadow-sm`}></div>
                    ))}
                  </div>
                  <span className="font-semibold text-slate-700">{option.name}</span>
                </button>
              ))}
            </div>
          </div>
        );
      case 2:
        return (
          <div className="space-y-6 animate-fade-in-up">
            <h2 className="text-2xl font-bold text-slate-900">Pick a furniture aesthetic</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {FURNITURE_STYLES.map((style) => (
                <button
                  key={style.name}
                  onClick={() => handleSelection('furnitureStyle', style.name)}
                  className="relative h-32 rounded-xl overflow-hidden group border border-slate-200 hover:border-orange-500 transition-all"
                >
                  <img 
                    src={style.img} 
                    alt={style.name} 
                    className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-black/40 group-hover:bg-black/50 transition-colors"></div>
                  <span className="absolute inset-0 flex items-center justify-center text-white font-bold text-lg drop-shadow-md">
                    {style.name}
                  </span>
                </button>
              ))}
            </div>
          </div>
        );
      case 3:
        return (
          <div className="space-y-6 animate-fade-in-up">
            <h2 className="text-2xl font-bold text-slate-900">How should the room feel?</h2>
            <div className="grid grid-cols-2 gap-4">
              {['Cozy', 'Airy', 'Luxurious', 'Minimal'].map((vibe) => (
                <button
                  key={vibe}
                  onClick={() => handleSelection('vibe', vibe)}
                  className="h-24 rounded-xl border border-slate-200 hover:bg-orange-600 hover:text-white transition-all font-bold text-lg"
                >
                  {vibe}
                </button>
              ))}
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 pt-20 pb-12 px-6 flex flex-col items-center">
      <div className="w-full max-w-2xl">
        <div className="flex gap-2 mb-8 max-w-md mx-auto items-center justify-between relative">
          <button 
            onClick={handleBack} 
            className="absolute left-[-48px] p-2 text-slate-400 hover:text-orange-600 transition-colors"
            aria-label="Back"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          {[1, 2, 3].map((i) => (
            <div key={i} className={`h-1 flex-1 rounded-full transition-colors ${i <= step ? 'bg-orange-600' : 'bg-slate-200'}`}></div>
          ))}
        </div>
        {renderStep()}
      </div>
    </div>
  );
};

export default StyleQuiz;