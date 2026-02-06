import React, { useState, useEffect } from 'react';
import { UserRole, User } from '../types';
import Button from '../components/Button';

interface OnboardingProps {
  onComplete: (role: UserRole) => void;
  onLogin: (user: User) => void;
  onSkip?: () => void;
  initialView?: 'auth' | 'personas';
}

const Onboarding: React.FC<OnboardingProps> = ({ onComplete, onLogin, onSkip, initialView = 'auth' }) => {
  const [view, setView] = useState<'auth' | 'personas'>(initialView);
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('signup');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');

  // Sync internal state if the prop changes (e.g., Guest mode triggered in parent)
  useEffect(() => {
    setView(initialView);
  }, [initialView]);

  const handleAuth = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (email && password) {
      if (authMode === 'login') {
          // EXISTING USER LOGIN FLOW
          // Mock fetching a full user profile with Role and data already set
          const existingUser: User = {
            name: 'Sarah Johnson',
            email: email,
            role: UserRole.CONSUMER, // Presence of role signals 'existing user' to App.tsx
            avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80'
          };
          onLogin(existingUser);
      } else {
          // NEW USER SIGNUP FLOW
          // Create basic user without role to trigger onboarding steps
          const newUser: User = {
            name: name || email.split('@')[0],
            email: email,
            // role is undefined -> App.tsx will show Personas screen next
          };
          onLogin(newUser);
      }
    }
  };

  if (view === 'auth') {
    return (
      <div className="fixed inset-0 z-50 flex flex-col items-center justify-center p-6 bg-slate-900 text-white overflow-hidden">
        {/* Background Decor */}
        <div className="absolute top-0 left-0 w-full h-full opacity-20 pointer-events-none">
          <div className="absolute top-[-10%] right-[-10%] w-96 h-96 bg-orange-500 rounded-full blur-3xl"></div>
          <div className="absolute bottom-[-10%] left-[-10%] w-96 h-96 bg-purple-500 rounded-full blur-3xl"></div>
        </div>

        <div className="z-10 max-w-md w-full">
            <div className="text-center mb-10">
                <h1 className="text-4xl font-bold mb-2 tracking-tighter">Welcome to Lumina</h1>
                <p className="text-slate-400">Design your dream space.</p>
            </div>

            <div className="bg-slate-800/50 border border-slate-700 p-8 rounded-3xl backdrop-blur-sm">
                <div className="flex gap-4 mb-8 p-1 bg-slate-900/50 rounded-xl">
                    <button 
                        onClick={() => setAuthMode('signup')}
                        className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${authMode === 'signup' ? 'bg-slate-700 text-white shadow-sm' : 'text-slate-400 hover:text-white'}`}
                    >
                        Sign Up
                    </button>
                    <button 
                        onClick={() => setAuthMode('login')}
                        className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${authMode === 'login' ? 'bg-slate-700 text-white shadow-sm' : 'text-slate-400 hover:text-white'}`}
                    >
                        Log In
                    </button>
                </div>

                <form onSubmit={handleAuth} className="space-y-4">
                    {authMode === 'signup' && (
                        <div className="space-y-1">
                            <label className="text-xs font-bold text-slate-400 uppercase">Full Name</label>
                            <input 
                                type="text" 
                                value={name}
                                onChange={e => setName(e.target.value)}
                                className="w-full bg-slate-900/50 border border-slate-600 rounded-xl p-3 text-white focus:border-orange-500 focus:ring-1 focus:ring-orange-500 outline-none transition-all"
                                placeholder="Jane Doe"
                                required={authMode === 'signup'}
                            />
                        </div>
                    )}
                    <div className="space-y-1">
                        <label className="text-xs font-bold text-slate-400 uppercase">Email Address</label>
                        <input 
                            type="email" 
                            value={email}
                            onChange={e => setEmail(e.target.value)}
                            className="w-full bg-slate-900/50 border border-slate-600 rounded-xl p-3 text-white focus:border-orange-500 focus:ring-1 focus:ring-orange-500 outline-none transition-all"
                            placeholder="you@example.com"
                            required
                        />
                    </div>
                    <div className="space-y-1">
                        <label className="text-xs font-bold text-slate-400 uppercase">Password</label>
                        <input 
                            type="password" 
                            value={password}
                            onChange={e => setPassword(e.target.value)}
                            className="w-full bg-slate-900/50 border border-slate-600 rounded-xl p-3 text-white focus:border-orange-500 focus:ring-1 focus:ring-orange-500 outline-none transition-all"
                            placeholder="••••••••"
                            required
                        />
                    </div>

                    <Button type="submit" className="w-full mt-6 text-lg bg-orange-600 hover:bg-orange-600 shadow-none border-none">
                        {authMode === 'signup' ? 'Create Account' : 'Sign In'}
                    </Button>
                </form>

                {onSkip && (
                  <div className="mt-6 text-center border-t border-slate-700 pt-6">
                    <button 
                      onClick={onSkip}
                      className="text-slate-400 hover:text-white text-sm font-medium transition-colors"
                    >
                      Continue as Guest &rarr;
                    </button>
                  </div>
                )}
            </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center p-6 bg-slate-900 text-white overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-0 left-0 w-full h-full opacity-20 pointer-events-none">
        <div className="absolute top-[-10%] right-[-10%] w-96 h-96 bg-orange-500 rounded-full blur-3xl"></div>
        <div className="absolute bottom-[-10%] left-[-10%] w-96 h-96 bg-purple-500 rounded-full blur-3xl"></div>
      </div>

      <div className="z-10 max-w-md w-full text-center space-y-8 animate-fade-in-up">
        <div className="mb-8">
            <h2 className="text-3xl font-bold mb-2">Who are you?</h2>
            <p className="text-slate-400">Tailor your experience.</p>
        </div>

        <div className="space-y-4">
          <div 
            onClick={() => onComplete(UserRole.CONSUMER)}
            className="group cursor-pointer bg-slate-800/50 hover:bg-slate-800 border border-slate-700 hover:border-orange-500 p-6 rounded-2xl transition-all duration-200 text-left"
          >
            <div className="flex items-center gap-4">
                <div className="p-3 bg-orange-500/20 rounded-xl text-orange-400 group-hover:bg-orange-500 group-hover:text-white transition-colors">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                    </svg>
                </div>
                <div>
                    <h3 className="text-lg font-bold">I'm a Homeowner</h3>
                    <p className="text-sm text-slate-400">Renovating my own property.</p>
                </div>
            </div>
          </div>

          <div 
            onClick={() => onComplete(UserRole.RENTER)}
            className="group cursor-pointer bg-slate-800/50 hover:bg-slate-800 border border-slate-700 hover:border-blue-500 p-6 rounded-2xl transition-all duration-200 text-left"
          >
            <div className="flex items-center gap-4">
                <div className="p-3 bg-blue-500/20 rounded-xl text-blue-400 group-hover:bg-blue-500 group-hover:text-white transition-colors">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                </div>
                <div>
                    <h3 className="text-lg font-bold">I'm a Renter</h3>
                    <p className="text-sm text-slate-400">Looking for temporary, friendly upgrades.</p>
                </div>
            </div>
          </div>

          <div 
            onClick={() => onComplete(UserRole.PRO)}
            className="group cursor-pointer bg-slate-800/50 hover:bg-slate-800 border border-slate-700 hover:border-purple-500 p-6 rounded-2xl transition-all duration-200 text-left"
          >
             <div className="flex items-center gap-4">
                <div className="p-3 bg-purple-500/20 rounded-xl text-purple-400 group-hover:bg-purple-500 group-hover:text-white transition-colors">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.384-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                    </svg>
                </div>
                <div>
                    <h3 className="text-lg font-bold">I'm a Pro Designer</h3>
                    <p className="text-sm text-slate-400">For client projects & visualizations.</p>
                </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Onboarding;