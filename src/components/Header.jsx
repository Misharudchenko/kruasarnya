import { useState } from 'react';
import { useStore } from '@nanostores/react';
import { $cart, addToCart, removeFromCart } from './CartStore.js';

export default function Header() {
  const [isOpen, setIsOpen] = useState(false);
  const cart = useStore($cart);
  const items = Object.entries(cart);
  const totalItems = Object.values(cart).reduce((a, b) => a + b, 0);

  return (
    <>
      <header className="fixed top-0 w-full bg-white/90 backdrop-blur-md z-50 border-b border-[#EBE3D5] shadow-sm">
        <div className="max-w-6xl mx-auto px-6 h-20 flex items-center justify-between">
          <a href="/"><img src="/logo.jpg" alt="Logo" className="h-16 object-contain" /></a>
          <button onClick={() => setIsOpen(true)} className="relative p-2 text-[#5C4332]">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeWidth="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"/></svg>
            <span className="absolute top-0 right-0 bg-[#8B5E34] text-white text-[11px] font-bold px-1.5 py-0.5 rounded-full">{totalItems}</span>
          </button>
        </div>
      </header>

      {isOpen && (
        <div className="fixed inset-0 z-[60] bg-black/40 backdrop-blur-sm flex justify-end">
          <div className="bg-white w-full max-w-sm h-full p-6 shadow-2xl flex flex-col">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-[#5C4332]">Ваш кошик</h2>
              <button onClick={() => setIsOpen(false)} className="text-[#8A7360] font-bold text-xl">✕</button>
            </div>
            
            <div className="flex-grow space-y-4 overflow-y-auto">
              {items.length === 0 ? <p className="text-[#8A7360]">Кошик порожній</p> : (
                items.map(([name, count]) => (
                  <div key={name} className="flex justify-between items-center py-2 border-b">
                    <span className="text-[#5C4332] font-medium text-sm">{name}</span>
                    <div className="flex items-center gap-3">
                      <button onClick={() => removeFromCart(name)} className="w-8 h-8 rounded-full bg-[#FAF7F2] text-[#8B5E34] font-bold hover:bg-[#EBE3D5]">−</button>
                      <span className="font-bold w-6 text-center text-[#5C4332]">{count}</span>
                      <button onClick={() => addToCart(name)} className="w-8 h-8 rounded-full bg-[#FAF7F2] text-[#8B5E34] font-bold hover:bg-[#EBE3D5]">+</button>
                    </div>
                  </div>
                ))
              )}
            </div>
            
            {items.length > 0 && (
              <button className="w-full mt-4 bg-[#8B5E34] text-white py-4 rounded-xl font-bold hover:bg-[#6B4A2A]">
                Оформити замовлення
              </button>
            )}
          </div>
        </div>
      )}
    </>
  );
}