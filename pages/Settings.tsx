import React, { useState } from 'react';
import { User } from '../types';
import Button from '../components/Button';

interface SettingsProps {
  user: User;
}

const Settings: React.FC<SettingsProps> = ({ user }) => {
  const [activeTab, setActiveTab] = useState<'profile' | 'orders' | 'payment' | 'addresses'>('profile');

  // Mock Data
  const orders = [
      { id: 'ORD-7782-X', date: 'Oct 24, 2023', total: 1240.50, status: 'Delivered', items: ['Harmony Sofa', 'Brass Lamp'] },
      { id: 'ORD-9921-Y', date: 'Nov 05, 2023', total: 45.90, status: 'Processing', items: ['Velvet Pillow'] }
  ];

  const addresses = [
      { id: 1, label: 'Home', line1: '123 Design Lane', city: 'San Francisco', state: 'CA', zip: '94103', default: true },
      { id: 2, label: 'Work', line1: '450 Tech Plaza', city: 'San Jose', state: 'CA', zip: '95110', default: false }
  ];

  const paymentMethods = [
      { id: 1, type: 'Visa', last4: '4242', exp: '12/24', default: true },
      { id: 2, type: 'Mastercard', last4: '8899', exp: '09/25', default: false }
  ];

  return (
    <div className="pt-20 pb-24 px-4 max-w-5xl mx-auto min-h-screen">
      <h1 className="text-3xl font-bold text-slate-900 mb-8">Account Settings</h1>

      <div className="flex flex-col md:flex-row gap-8">
          {/* Settings Navigation Sidebar */}
          <div className="w-full md:w-64 space-y-2 shrink-0">
              <button 
                onClick={() => setActiveTab('profile')}
                className={`w-full text-left px-4 py-3 rounded-xl font-medium transition-colors flex items-center gap-3 ${activeTab === 'profile' ? 'bg-orange-50 text-orange-600' : 'text-slate-600 hover:bg-slate-50'}`}
              >
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
                  Profile & Security
              </button>
              <button 
                onClick={() => setActiveTab('orders')}
                className={`w-full text-left px-4 py-3 rounded-xl font-medium transition-colors flex items-center gap-3 ${activeTab === 'orders' ? 'bg-orange-50 text-orange-600' : 'text-slate-600 hover:bg-slate-50'}`}
              >
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" /></svg>
                  My Orders
              </button>
              <button 
                onClick={() => setActiveTab('payment')}
                className={`w-full text-left px-4 py-3 rounded-xl font-medium transition-colors flex items-center gap-3 ${activeTab === 'payment' ? 'bg-orange-50 text-orange-600' : 'text-slate-600 hover:bg-slate-50'}`}
              >
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" /></svg>
                  Payment Methods
              </button>
              <button 
                onClick={() => setActiveTab('addresses')}
                className={`w-full text-left px-4 py-3 rounded-xl font-medium transition-colors flex items-center gap-3 ${activeTab === 'addresses' ? 'bg-orange-50 text-orange-600' : 'text-slate-600 hover:bg-slate-50'}`}
              >
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                  Saved Addresses
              </button>
          </div>

          {/* Main Content Area */}
          <div className="flex-1 space-y-6">
            
            {activeTab === 'profile' && (
                <>
                    {/* Profile Section */}
                    <section className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm animate-fade-in-up">
                        <h2 className="text-lg font-bold text-slate-900 mb-4 border-b border-slate-100 pb-2">Profile Information</h2>
                        <div className="flex items-center gap-4 mb-6">
                            <div className="w-16 h-16 bg-slate-200 rounded-full flex items-center justify-center text-slate-500 font-bold text-2xl">
                                {user.name.charAt(0)}
                            </div>
                            <div>
                                <p className="font-bold text-lg">{user.name}</p>
                                <p className="text-slate-500">{user.email}</p>
                                <span className="inline-block mt-2 bg-orange-100 text-orange-700 text-xs px-2 py-1 rounded font-bold uppercase">{user.role || 'User'}</span>
                            </div>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
                                <input type="text" defaultValue={user.name} className="w-full p-2 border border-slate-200 rounded-lg bg-transparent" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
                                <input type="email" defaultValue={user.email} disabled className="w-full p-2 border border-slate-200 rounded-lg bg-slate-50 text-slate-500" />
                            </div>
                        </div>
                        <div className="mt-4 flex justify-end">
                            <Button variant="primary" className="text-sm py-2">Update Profile</Button>
                        </div>
                    </section>

                    {/* Preferences Section */}
                    <section className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm animate-fade-in-up">
                        <h2 className="text-lg font-bold text-slate-900 mb-4 border-b border-slate-100 pb-2">Notifications & Preferences</h2>
                        <div className="space-y-4">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="font-medium text-slate-900">Email Notifications</p>
                                    <p className="text-xs text-slate-500">Receive design updates and promos</p>
                                </div>
                                <input type="checkbox" defaultChecked className="w-5 h-5 text-orange-600 rounded" />
                            </div>
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="font-medium text-slate-900">SMS Notifications</p>
                                    <p className="text-xs text-slate-500">Get order updates via text</p>
                                </div>
                                <input type="checkbox" className="w-5 h-5 text-orange-600 rounded" />
                            </div>
                            <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                                <div>
                                    <p className="font-medium text-slate-900">High Contrast Mode</p>
                                    <p className="text-xs text-slate-500">Increase visibility for accessibility</p>
                                </div>
                                <input type="checkbox" className="w-5 h-5 text-orange-600 rounded" />
                            </div>
                        </div>
                    </section>
                </>
            )}

            {activeTab === 'orders' && (
                <section className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm animate-fade-in-up">
                    <h2 className="text-lg font-bold text-slate-900 mb-4 border-b border-slate-100 pb-2">Order History</h2>
                    <div className="space-y-4">
                        {orders.map(order => (
                            <div key={order.id} className="border border-slate-100 rounded-xl p-4 hover:border-orange-200 transition-colors">
                                <div className="flex justify-between items-start mb-2">
                                    <div>
                                        <p className="font-bold text-slate-900">{order.id}</p>
                                        <p className="text-xs text-slate-500">{order.date}</p>
                                    </div>
                                    <span className={`px-2 py-1 rounded-full text-xs font-bold ${
                                        order.status === 'Delivered' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'
                                    }`}>
                                        {order.status}
                                    </span>
                                </div>
                                <div className="text-sm text-slate-600 mb-2">
                                    {order.items.join(', ')}
                                </div>
                                <div className="flex justify-between items-center border-t border-slate-50 pt-2 mt-2">
                                    <span className="font-bold text-slate-900">${order.total.toFixed(2)}</span>
                                    <button className="text-orange-600 text-sm font-medium hover:text-orange-700">View Details</button>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>
            )}

            {activeTab === 'payment' && (
                <section className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm animate-fade-in-up">
                    <div className="flex justify-between items-center mb-4 border-b border-slate-100 pb-2">
                         <h2 className="text-lg font-bold text-slate-900">Payment Methods</h2>
                         <button className="text-sm text-orange-600 font-bold hover:text-orange-700">+ Add New</button>
                    </div>
                    <div className="space-y-3">
                        {paymentMethods.map(method => (
                            <div key={method.id} className="flex items-center justify-between p-4 border border-slate-100 rounded-xl">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-6 bg-slate-100 rounded flex items-center justify-center text-xs font-bold text-slate-500">
                                        {method.type === 'Visa' ? 'VISA' : 'MC'}
                                    </div>
                                    <div>
                                        <p className="font-medium text-slate-900">{method.type} ending in {method.last4}</p>
                                        <p className="text-xs text-slate-500">Expires {method.exp}</p>
                                    </div>
                                </div>
                                {method.default && (
                                    <span className="bg-slate-100 text-slate-600 text-xs px-2 py-1 rounded">Default</span>
                                )}
                            </div>
                        ))}
                    </div>
                </section>
            )}

            {activeTab === 'addresses' && (
                <section className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm animate-fade-in-up">
                     <div className="flex justify-between items-center mb-4 border-b border-slate-100 pb-2">
                         <h2 className="text-lg font-bold text-slate-900">Saved Addresses</h2>
                         <button className="text-sm text-orange-600 font-bold hover:text-orange-700">+ Add New</button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {addresses.map(addr => (
                            <div key={addr.id} className="p-4 border border-slate-100 rounded-xl relative group hover:border-orange-200 transition-colors">
                                <div className="flex justify-between mb-2">
                                    <span className="font-bold text-slate-900">{addr.label}</span>
                                    {addr.default && <span className="text-xs bg-slate-100 text-slate-500 px-2 py-0.5 rounded">Default</span>}
                                </div>
                                <p className="text-sm text-slate-600">{addr.line1}</p>
                                <p className="text-sm text-slate-600">{addr.city}, {addr.state} {addr.zip}</p>
                                
                                <div className="mt-4 flex gap-3 text-sm font-medium">
                                    <button className="text-slate-400 hover:text-orange-600">Edit</button>
                                    <button className="text-slate-400 hover:text-red-600">Remove</button>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>
            )}

            {activeTab === 'profile' && (
                <section className="bg-red-50 p-6 rounded-2xl border border-red-100 animate-fade-in-up">
                    <h2 className="text-lg font-bold text-red-900 mb-2">Danger Zone</h2>
                    <p className="text-sm text-red-700 mb-4">Permanently delete your account and all saved designs.</p>
                    <Button variant="outline" className="border-red-200 text-red-600 hover:bg-red-100 hover:border-red-300">Delete Account</Button>
                </section>
            )}
          </div>
      </div>
    </div>
  );
};

export default Settings;