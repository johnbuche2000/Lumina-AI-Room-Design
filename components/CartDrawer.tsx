import React, { useState } from 'react';
import { CartItem } from '../types';
import Button from './Button';
import StripeCheckout from './StripeCheckout';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  onRemoveItem: (id: string) => void;
  onUpdateQuantity: (id: string, delta: number) => void;
  onCheckout: () => void;
}

const CartDrawer: React.FC<CartDrawerProps> = ({ isOpen, onClose, items, onRemoveItem, onUpdateQuantity, onCheckout }) => {
  const [view, setView] = useState<'cart' | 'checkout'>('cart');
  const total = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  const handleInitCheckout = () => {
    setView('checkout');
  };

  const handleClose = () => {
      onClose();
      // Reset view after animation finishes for next open
      setTimeout(() => setView('cart'), 300);
  };

  const handlePaymentSuccess = () => {
      onCheckout();
      setView('cart'); // Reset for next time
  };

  return (
    <>
      {/* Backdrop */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 transition-opacity" 
          onClick={handleClose}
        />
      )}
      
      {/* Drawer */}
      <div className={`fixed top-0 right-0 h-full w-full max-w-md bg-white z-50 transform transition-transform duration-300 ease-in-out shadow-2xl ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}>
        
        {view === 'checkout' ? (
            <StripeCheckout 
                amount={total} 
                onSuccess={handlePaymentSuccess} 
                onCancel={() => setView('cart')} 
            />
        ) : (
            <div className="flex flex-col h-full">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
                <h2 className="text-lg font-bold text-slate-900">Shopping Cart ({items.length})</h2>
                <button onClick={handleClose} className="p-2 hover:bg-slate-200 rounded-full transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
                </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {items.length === 0 ? (
                <div className="text-center py-20 text-slate-500 flex flex-col items-center">
                    <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mb-4 text-slate-400">
                        <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" /></svg>
                    </div>
                    <p className="font-medium">Your cart is empty.</p>
                    <p className="text-sm mt-1">Start designing to find products!</p>
                </div>
                ) : (
                items.map((item) => (
                    <div key={item.id} className="flex gap-4 p-3 bg-white border border-slate-100 rounded-xl shadow-sm hover:shadow-md transition-shadow">
                    <img src={item.image_url} alt={item.name} className="w-24 h-24 object-cover rounded-lg bg-slate-100" />
                    <div className="flex-1 flex flex-col justify-between">
                        <div className="flex justify-between items-start">
                            <div>
                                <h3 className="font-bold text-slate-900 line-clamp-1">{item.name}</h3>
                                <p className="text-xs text-slate-500 uppercase tracking-wide font-semibold">{item.retailer}</p>
                            </div>
                            <button onClick={() => onRemoveItem(item.id)} className="text-slate-300 hover:text-red-500 transition-colors p-1">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                    <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                                </svg>
                            </button>
                        </div>
                        
                        <div className="flex justify-between items-end mt-2">
                             {/* Quantity Controls */}
                            <div className="flex items-center border border-slate-200 rounded-lg bg-slate-50">
                                <button 
                                    onClick={() => onUpdateQuantity(item.id, -1)}
                                    className="w-8 h-8 flex items-center justify-center text-slate-500 hover:bg-slate-100 hover:text-slate-900 rounded-l-lg"
                                >-</button>
                                <span className="w-8 text-center text-sm font-semibold">{item.quantity}</span>
                                <button 
                                    onClick={() => onUpdateQuantity(item.id, 1)}
                                    className="w-8 h-8 flex items-center justify-center text-slate-500 hover:bg-slate-100 hover:text-slate-900 rounded-r-lg"
                                >+</button>
                            </div>
                            <span className="font-bold text-lg text-orange-600">${(item.price * item.quantity).toFixed(2)}</span>
                        </div>
                    </div>
                    </div>
                ))
                )}
            </div>

            <div className="p-6 bg-slate-50 border-t border-slate-200">
                <div className="space-y-2 mb-6">
                    <div className="flex justify-between text-slate-600">
                        <span>Subtotal</span>
                        <span>${total.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-slate-600">
                        <span>Shipping</span>
                        <span>Free</span>
                    </div>
                    <div className="border-t border-slate-200 pt-2 flex justify-between text-xl font-bold text-slate-900">
                        <span>Total</span>
                        <span>${total.toFixed(2)}</span>
                    </div>
                </div>
                <Button 
                    onClick={handleInitCheckout} 
                    className="w-full shadow-lg shadow-orange-100"
                    disabled={items.length === 0}
                >
                Checkout with Stripe
                </Button>
                <p className="text-xs text-center text-slate-400 mt-3 flex items-center justify-center gap-1">
                <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 14h-2v-2h2v2zm0-4h-2V7h2v5z"/></svg>
                Secure Transaction • Encrypted
                </p>
            </div>
            </div>
        )}
      </div>
    </>
  );
};

export default CartDrawer;