import React, { useState } from 'react';
import { UserRole, DesignRequest, Product, CartItem, UserPreferences, DesignResult as DesignResultType, User } from './types';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import LeftNav from './components/LeftNav';
import CartDrawer from './components/CartDrawer';
import Onboarding from './pages/Onboarding';
import RoomCapture from './pages/RoomCapture';
import DesignResult from './pages/DesignResult';
import StyleQuiz from './pages/StyleQuiz';
import DesignGallery from './pages/DesignGallery';
import Settings from './pages/Settings';
import Shop from './pages/Shop';
import Home from './pages/Home';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<UserRole | null>(null);
  const [preferences, setPreferences] = useState<UserPreferences | null>(null);
  
  // Navigation State
  const [view, setView] = useState<'home' | 'create' | 'gallery' | 'settings' | 'shop'>('home');
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  
  const [designRequest, setDesignRequest] = useState<DesignRequest | null>(null);
  const [viewingDesign, setViewingDesign] = useState<DesignResultType | null>(null);
  
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [showConfetti, setShowConfetti] = useState(false);
  
  // Saved Designs State (In-memory for prototype)
  const [savedDesigns, setSavedDesigns] = useState<DesignResultType[]>([]);

  const handleLogin = (loggedInUser: User) => {
    setUser(loggedInUser);
    
    // Existing User Flow: If the user object already has a role, we skip onboarding steps
    if (loggedInUser.role) {
      setRole(loggedInUser.role);
      // Mock fetching existing preferences so they don't have to retake the quiz
      setPreferences({
          colorPalette: 'Warm Neutrals',
          furnitureStyle: 'Modern',
          vibe: 'Cozy'
      });
    } else {
        // New User Flow: Clear state to force onboarding (Personas -> Quiz)
        setRole(null);
        setPreferences(null);
    }
  };

  const handleSkipAuth = () => {
    setUser({
      name: 'Guest',
      email: '',
      isGuest: true
    });
  };

  const handleLogout = () => {
    setUser(null);
    setRole(null);
    setPreferences(null);
    setDesignRequest(null);
    setViewingDesign(null);
    setView('home');
    setIsSidebarOpen(false);
  };

  const handlePersonaSelect = (selectedRole: UserRole) => {
    setRole(selectedRole);
    if (user) {
        setUser({ ...user, role: selectedRole });
    }
  };

  const addToCart = (product: Product, quantity: number = 1) => {
    setCartItems(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item => item.id === product.id ? { ...item, quantity: item.quantity + quantity } : item);
      }
      return [...prev, { ...product, quantity }];
    });
    setIsCartOpen(true);
  };

  const updateCartQuantity = (id: string, delta: number) => {
    setCartItems(prev => prev.map(item => {
      if (item.id === id) {
        const newQty = Math.max(1, item.quantity + delta);
        return { ...item, quantity: newQty };
      }
      return item;
    }));
  };

  const removeFromCart = (id: string) => {
    setCartItems(prev => prev.filter(item => item.id !== id));
  };

  const handleCheckout = () => {
    setIsCartOpen(false);
    setShowConfetti(true);
    setCartItems([]);
    setTimeout(() => {
        setShowConfetti(false);
    }, 4000);
  };

  const handleDesignRequest = (req: DesignRequest) => {
    setDesignRequest({
      ...req,
      userPreferences: preferences || undefined
    });
    setViewingDesign(null);
  };

  const saveDesign = (design: DesignResultType) => {
    setSavedDesigns(prev => [design, ...prev]);
  };

  const updateDesignName = (id: string, newName: string) => {
    setSavedDesigns(prev => prev.map(d => d.id === id ? { ...d, name: newName } : d));
  };

  const handleNavigate = (v: string) => {
    if (v === 'home' || v === 'create' || v === 'gallery' || v === 'settings' || v === 'shop') {
        setView(v as any);
        if (v === 'create') {
            setDesignRequest(null);
            setViewingDesign(null);
        }
    }
    setIsSidebarOpen(false);
  };

  const renderContent = () => {
    // 1. Auth & Onboarding Flow
    if (!user) {
        return <Onboarding onComplete={handlePersonaSelect} onLogin={handleLogin} onSkip={handleSkipAuth} initialView="auth" />;
    }

    if (!role) {
      return <Onboarding onComplete={handlePersonaSelect} onLogin={handleLogin} onSkip={handleSkipAuth} initialView="personas" />;
    }

    if (!preferences) {
      return (
        <StyleQuiz 
          onComplete={setPreferences} 
          onBack={() => setRole(null)}
        />
      );
    }

    // 2. Main App View Switching
    if (view === 'home') {
      return <Home onStartDesign={() => {
          setView('create');
          setDesignRequest(null);
          setViewingDesign(null);
      }} />;
    }

    if (view === 'settings') {
      return <Settings user={user} />;
    }

    if (view === 'gallery') {
       return (
          <DesignGallery 
            designs={savedDesigns} 
            onSelectDesign={(design) => {
              setViewingDesign(design);
              setDesignRequest(design.request);
              setView('create');
            }}
            onCreateNew={() => {
              setDesignRequest(null);
              setViewingDesign(null);
              setView('create');
            }}
            onRename={updateDesignName}
          />
       );
    }

    if (view === 'shop') {
        return (
            <Shop 
                savedDesigns={savedDesigns} 
                onAddToCart={addToCart} 
            />
        );
    }

    // 3. Creation / Result Flow
    if (!designRequest) {
      return (
          <RoomCapture 
            onNext={handleDesignRequest} 
            // Fix: Go back to Home if user is fully onboarded, instead of clearing preferences
            onBack={() => setView('home')}
          />
      );
    }

    return (
        <DesignResult 
            request={designRequest} 
            existingResult={viewingDesign || undefined}
            onAddToCart={addToCart}
            onSave={saveDesign}
            onBack={() => setDesignRequest(null)}
            isGuest={user.isGuest}
            onAuthTrigger={() => setUser(null)}
        />
    );
  };

  const isAppMode = user && role && preferences;

  return (
    <div className="font-sans text-slate-900 bg-gray-50 min-h-screen flex flex-col md:flex-row">
      
      {/* Desktop Navigation */}
      {isAppMode && (
          <div className="hidden md:block fixed left-0 top-0 h-full z-50">
             <LeftNav 
                currentView={view} 
                onNavigate={handleNavigate} 
                userRole={role} 
                onLogout={handleLogout}
                cartItemCount={cartItems.reduce((a,b)=>a+b.quantity,0)}
                onCartClick={() => setIsCartOpen(true)}
             />
          </div>
      )}

      {/* Main Container */}
      <div className={`flex-1 flex flex-col min-h-screen transition-all duration-300 ${isAppMode ? 'md:pl-64' : ''}`}>
        
        {/* Mobile Header - Hidden on Desktop if in App Mode */}
        <Header 
          onCartClick={() => setIsCartOpen(true)}
          cartItemCount={cartItems.reduce((a,b) => a+b.quantity, 0)}
          onHomeClick={() => handleNavigate('home')}
          onMenuClick={() => setIsSidebarOpen(true)}
          className={isAppMode ? 'md:hidden' : ''}
        />

        {/* Mobile Sidebar Drawer */}
        <Sidebar 
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
          onNavigate={handleNavigate}
          user={user}
          onLogout={handleLogout}
        />

        {/* Main Content */}
        {/* If Header is hidden (Desktop App Mode), remove top padding */}
        <main className={`flex-1 relative min-h-screen ${isAppMode ? 'pt-16 md:pt-0' : 'pt-16'}`}>
          {renderContent()}
        </main>
      </div>

      <CartDrawer 
        isOpen={isCartOpen} 
        onClose={() => setIsCartOpen(false)} 
        items={cartItems}
        onRemoveItem={removeFromCart}
        onUpdateQuantity={updateCartQuantity}
        onCheckout={handleCheckout}
      />
      
      {showConfetti && (
          <div className="fixed inset-0 pointer-events-none z-50 flex items-center justify-center">
              <div className="bg-green-500 text-white px-8 py-4 rounded-full shadow-xl animate-bounce">
                  Order Confirmed! 🎉
              </div>
          </div>
      )}
    </div>
  );
};

export default App;