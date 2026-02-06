import React, { useState } from 'react';
import Button from './Button';

interface StripeCheckoutProps {
  amount: number;
  onSuccess: () => void;
  onCancel: () => void;
}

const StripeCheckout: React.FC<StripeCheckoutProps> = ({ amount, onSuccess, onCancel }) => {
  const [processing, setProcessing] = useState(false);
  const [step, setStep] = useState<'details' | 'processing' | 'success'>('details');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setProcessing(true);
    setStep('processing');
    
    // Simulate payment processing delay
    setTimeout(() => {
      setStep('success');
      setTimeout(() => {
        onSuccess();
      }, 1000);
    }, 2000);
  };

  if (step === 'success') {
    return (
      <div className="flex flex-col items-center justify-center h-full p-8 text-center animate-fade-in-up">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4 text-green-600">
           <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
           </svg>
        </div>
        <h3 className="text-xl font-bold text-slate-900">Payment Successful</h3>
        <p className="text-slate-500 mt-2">Redirecting...</p>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col bg-white animate-fade-in-up">
      <div className="p-4 border-b border-slate-100 flex justify-between items-center">
        <div className="flex items-center gap-2">
           <svg className="h-6 text-[#635BFF]" viewBox="0 0 40 17" fill="currentColor">
             <path d="M3.78 12.87c.86 0 1.56-.37 1.88-1.02V8.58c-.32-.65-1.02-1.02-1.88-1.02-.95 0-1.66.44-1.66 1.4v2.5c0 .97.7 1.41 1.66 1.41zm3.2-4.04c0 1.95-1.4 3.3-3.2 3.3-1.08 0-1.93-.45-2.28-1.25V17H0V4.54h1.5v1.22c.36-.8 1.2-1.24 2.29-1.24 1.8 0 3.2 1.34 3.2 3.3zM15.42 16.66V8.94h-1.63v7.72h1.63zm-3.66 0V8.94h-1.63v7.72h1.63zM13.59 7.02c.6 0 1.05-.44 1.05-1.03 0-.6-.46-1.03-1.05-1.03-.6 0-1.06.44-1.06 1.03 0 .6.46 1.03 1.06 1.03zm-3.66 0c.6 0 1.05-.44 1.05-1.03 0-.6-.46-1.03-1.05-1.03-.6 0-1.06.44-1.06 1.03 0 .6.46 1.03 1.06 1.03zm12.37 5.7h-3.4v-4.1c0-1.04.77-1.41 1.4-1.41.38 0 .64.08.81.14l.26-1.5c-.26-.1-.6-.16-.96-.16-1.06 0-1.66.52-1.92 1.25l-.04-.03v-1.1h-1.54v7.72h1.62v-3.72c0-.62.45-.89.87-.89.3 0 .5.08.64.15v3.65h1.63zm3.74 3.94V11.2c0-1.36.94-1.87 2-1.87 1.04 0 1.58.58 1.58 1.46v5.87h1.63V10.6c0-1.6-1.13-2.67-2.73-2.67-1.03 0-1.65.5-1.94 1.2v-1.1h-1.53v8.62h1.62v-.01zm11.77-6.84c-1.8 0-3.1 1.37-3.1 3.26 0 2.05 1.42 3.32 3.4 3.32 1.56 0 2.66-.8 2.97-2.05l-1.45-.36c-.18.72-.75 1.12-1.52 1.12-.86 0-1.54-.53-1.67-1.45h4.72c.04-.26.06-.52.06-.75 0-1.87-1.25-3.1-3.4-3.1zm0 1.29c.8 0 1.4.52 1.56 1.4h-3.2c.2-.9.84-1.4 1.63-1.4z" />
           </svg>
        </div>
        <button onClick={onCancel} className="text-slate-400 hover:text-slate-600">
           <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
           </svg>
        </button>
      </div>

      <div className="flex-1 p-6 overflow-y-auto">
        <div className="text-center mb-6">
           <p className="text-slate-500 text-sm">Pay Lumina Design</p>
           <h2 className="text-3xl font-bold text-slate-900">${amount.toFixed(2)}</h2>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
           
           <div className="space-y-4">
               <h3 className="text-sm font-bold text-slate-900 border-b pb-2">Shipping Information</h3>
               
               <div className="grid grid-cols-2 gap-4">
                   <div className="space-y-1">
                      <label className="block text-xs font-semibold text-slate-700 uppercase">First Name</label>
                      <input type="text" required className="w-full p-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-orange-500 outline-none" />
                   </div>
                   <div className="space-y-1">
                      <label className="block text-xs font-semibold text-slate-700 uppercase">Last Name</label>
                      <input type="text" required className="w-full p-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-orange-500 outline-none" />
                   </div>
               </div>

               <div className="space-y-1">
                  <label className="block text-xs font-semibold text-slate-700 uppercase">Street Address</label>
                  <input type="text" required placeholder="123 Design Lane" className="w-full p-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-orange-500 outline-none" />
               </div>

               <div className="grid grid-cols-2 gap-4">
                   <div className="space-y-1">
                      <label className="block text-xs font-semibold text-slate-700 uppercase">City</label>
                      <input type="text" required className="w-full p-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-orange-500 outline-none" />
                   </div>
                   <div className="space-y-1">
                      <label className="block text-xs font-semibold text-slate-700 uppercase">Zip Code</label>
                      <input type="text" required className="w-full p-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-orange-500 outline-none" />
                   </div>
               </div>
           </div>

           <div className="space-y-4 pt-4">
               <h3 className="text-sm font-bold text-slate-900 border-b pb-2">Payment Details</h3>
               
               <div className="space-y-1">
                  <label className="block text-xs font-semibold text-slate-700 uppercase">Card Information</label>
                  <div className="border border-slate-200 rounded-lg overflow-hidden bg-slate-50 focus-within:ring-2 focus-within:ring-orange-500">
                     <input type="text" required placeholder="Card number" className="w-full p-3 bg-transparent border-b border-slate-200 outline-none" />
                     <div className="flex">
                        <input type="text" required placeholder="MM / YY" className="w-1/2 p-3 bg-transparent border-r border-slate-200 outline-none" />
                        <input type="text" required placeholder="CVC" className="w-1/2 p-3 bg-transparent outline-none" />
                     </div>
                  </div>
               </div>

               <div className="space-y-1">
                  <label className="block text-xs font-semibold text-slate-700 uppercase">Cardholder Name</label>
                  <input type="text" required placeholder="Name on card" className="w-full p-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-orange-500 outline-none" />
               </div>
           </div>

           <div className="pt-4">
             <Button 
                type="submit" 
                className="w-full !bg-orange-600 hover:!bg-orange-700 text-white py-4 text-lg font-semibold shadow-lg shadow-orange-200"
                isLoading={processing}
             >
                Pay ${amount.toFixed(2)}
             </Button>
           </div>
        </form>
        
        <div className="mt-6 flex items-center justify-center gap-2 text-slate-400 text-xs">
           <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 14h-2v-2h2v2zm0-4h-2V7h2v5z"/></svg>
           <span>Powered by Stripe</span>
        </div>
      </div>
    </div>
  );
};

export default StripeCheckout;