import { useState } from 'react';
import { useStore } from '@nanostores/react';
import { $cart, addToCart, removeFromCart } from './CartStore.js';

// Проста генерація дат
const getNextDeliveryDates = () => {
  const dates = [];
  const d = new Date();
  for (let i = 1; i <= 14; i++) {
    d.setDate(d.getDate() + 1);
    const day = d.getDay();
    if (day === 2 || day === 5) { 
      const dayName = day === 2 ? 'Вівторок' : 'П\'ятниця';
      const dateStr = d.toLocaleDateString('uk-UA', { day: '2-digit', month: '2-digit' });
      dates.push(`${dayName}, ${dateStr}`);
    }
  }
  return dates.slice(0, 4); 
};

const AVAILABLE_DATES = getNextDeliveryDates();
const TIME_SLOTS = ["12:00", "12:30", "13:00", "13:30", "14:00", "14:30", "15:00", "15:30", "16:00", "16:30", "17:00", "17:30", "18:00"];

export default function Header() {
  const [isOpen, setIsOpen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isCheckout, setIsCheckout] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  
  const [formData, setFormData] = useState({ 
    name: '', 
    phone: '',
    date: AVAILABLE_DATES[0],
    time: TIME_SLOTS[0]
  }); 

  const cart = useStore($cart);
  const items = Object.entries(cart);
  const totalItems = Object.values(cart).reduce((a, b) => a + b, 0);

  const handleClose = () => {
    setIsOpen(false);
    setTimeout(() => {
      setIsCheckout(false);
      setIsSuccess(false);
      setFormData({ name: '', phone: '', date: AVAILABLE_DATES[0], time: TIME_SLOTS[0] });
    }, 300);
  };

  const handleOrderSubmit = async (e) => {
    e.preventDefault();

    const orderData = {
      name: formData.name,
      phone: formData.phone,
      date: formData.date,
      time: formData.time,
      items: items.map(([name, count]) => ({ name, quantity: count })),
      total: "Уточнюється"
    };

    try {
      await fetch('http://localhost:3001/api/order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderData)
      });
      
      $cart.set({});
      setIsSuccess(true);
    } catch (error) {
      alert("Сервер замовлень зараз недоступний. Перевірте, чи запущено бота.");
    }
  };

  return (
    <>
      <header className="fixed top-0 w-full bg-white/90 backdrop-blur-md z-50 border-b border-[#EBE3D5] shadow-sm">
        <div className="max-w-6xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="p-2 text-[#5C4332] hover:bg-[#F5EFE6] rounded-xl transition-colors">
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {isMenuOpen ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /> : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />}
              </svg>
            </button>
            <a href="/"><img src="/logo.jpg" alt="Logo" className="h-16 object-contain" /></a>
          </div>

          <button onClick={() => setIsOpen(true)} className="relative p-2 text-[#5C4332]">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeWidth="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"/></svg>
            {totalItems > 0 && <span className="absolute top-0 right-0 bg-[#8B5E34] text-white text-[11px] font-bold px-1.5 py-0.5 rounded-full">{totalItems}</span>}
          </button>
        </div>
        
        {isMenuOpen && (
          <div className="absolute top-20 left-0 w-full bg-white border-b border-[#EBE3D5] shadow-lg flex flex-col py-2 z-40">
            <a href="#pastries" onClick={() => setIsMenuOpen(false)} className="px-6 py-4 text-[#5C4332] font-bold text-lg hover:bg-[#F5EFE6] border-b border-[#EBE3D5]/50">🥐 Круасани та солодка випічка</a>
            <a href="#bread" onClick={() => setIsMenuOpen(false)} className="px-6 py-4 text-[#5C4332] font-bold text-lg hover:bg-[#F5EFE6]">🥖 Свіжий хліб</a>
          </div>
        )}
      </header>

      {isOpen && (
        <div className="fixed inset-0 z-[60] bg-black/40 backdrop-blur-sm flex justify-end">
          <div className="bg-white w-full max-w-sm h-full p-6 shadow-2xl flex flex-col">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-[#5C4332]">{isSuccess ? "Успіх!" : isCheckout ? "Оформлення" : "Ваш кошик"}</h2>
              <button onClick={handleClose} className="text-[#8A7360] hover:text-[#5C4332] font-bold text-xl">✕</button>
            </div>
            
            {isSuccess ? (
              <div className="flex-grow flex flex-col items-center justify-center text-center pb-10">
                <div className="w-16 h-16 bg-[#EBE3D5] text-[#8B5E34] rounded-full flex items-center justify-center text-3xl mb-4">✓</div>
                <h3 className="text-xl font-bold text-[#5C4332] mb-3">Замовлення прийнято!</h3>
                <button onClick={handleClose} className="w-full bg-[#8B5E34] text-white py-4 rounded-xl font-bold mt-4 hover:bg-[#6B4A2A]">Добре, дякую</button>
              </div>
            ) : isCheckout ? (
              <form onSubmit={handleOrderSubmit} className="flex-grow flex flex-col">
                <div className="space-y-4">
                  <input type="text" placeholder="Ваше Ім'я та Прізвище" required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full border border-[#EBE3D5] p-4 rounded-xl outline-none focus:border-[#8B5E34] text-[#5C4332]" />
                  <input type="tel" placeholder="Номер телефону" required value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} className="w-full border border-[#EBE3D5] p-4 rounded-xl outline-none focus:border-[#8B5E34] text-[#5C4332]" />
                  <div className="flex gap-2">
                    <select value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})} className="w-3/5 border border-[#EBE3D5] p-3.5 rounded-xl text-[#5C4332] bg-white">
                      {AVAILABLE_DATES.map(date => <option key={date} value={date}>{date}</option>)}
                    </select>
                    <select value={formData.time} onChange={e => setFormData({...formData, time: e.target.value})} className="w-2/5 border border-[#EBE3D5] p-3.5 rounded-xl text-[#5C4332] bg-white">
                      {TIME_SLOTS.map(time => <option key={time} value={time}>{time}</option>)}
                    </select>
                  </div>
                </div>
                <div className="mt-auto pt-4 flex flex-col gap-3">
                  <button type="submit" className="w-full bg-[#8B5E34] text-white py-4 rounded-xl font-bold hover:bg-[#6B4A2A]">Підтвердити замовлення</button>
                  <button type="button" onClick={() => setIsCheckout(false)} className="text-[#8A7360] text-sm py-2 hover:text-[#5C4332]">← Назад до товарів</button>
                </div>
              </form>
            ) : (
              <>
                <div className="flex-grow space-y-4 overflow-y-auto pr-2">
                  {items.length === 0 ? <p className="text-[#8A7360] text-center mt-10">Кошик порожній</p> : items.map(([name, count]) => (
                    <div key={name} className="flex justify-between items-center py-3 border-b border-[#EBE3D5]">
                      <span className="text-[#5C4332] font-medium text-sm pr-4">{name}</span>
                      <div className="flex items-center gap-3">
                        <button onClick={() => removeFromCart(name)} className="w-8 h-8 rounded-full bg-[#FAF7F2] text-[#8B5E34] font-bold hover:bg-[#EBE3D5]">−</button>
                        <span className="font-bold w-4 text-center text-[#5C4332]">{count}</span>
                        <button onClick={() => addToCart(name)} className="w-8 h-8 rounded-full bg-[#FAF7F2] text-[#8B5E34] font-bold hover:bg-[#EBE3D5]">+</button>
                      </div>
                    </div>
                  ))}
                </div>
                {items.length > 0 && (
                  <div className="mt-auto pt-4 border-t border-[#EBE3D5]">
                    <button onClick={() => setIsCheckout(true)} className="w-full bg-[#8B5E34] text-white py-4 rounded-xl font-bold hover:bg-[#6B4A2A] shadow-md">Оформити замовлення</button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}