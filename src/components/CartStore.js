import { atom } from 'nanostores';

export const $cart = atom({});

export function addToCart(itemName) {
  const cart = $cart.get();
  $cart.set({ ...cart, [itemName]: (cart[itemName] || 0) + 1 });
}

export function removeFromCart(itemName) {
  const cart = $cart.get();
  if (!cart[itemName]) return;
  
  if (cart[itemName] === 1) {
    const newCart = { ...cart };
    delete newCart[itemName];
    $cart.set(newCart);
  } else {
    $cart.set({ ...cart, [itemName]: cart[itemName] - 1 });
  }
}