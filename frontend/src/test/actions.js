import { screen, within } from '@testing-library/react';

/** Adds a Menu Item to the Cart from the menu page, as a Customer would. */
export async function addToCart(user, name, { size, quantity = 1 } = {}) {
  await user.click(screen.getByRole('button', { name: `Add ${name} to cart` }));
  const dialog = await screen.findByRole('dialog');
  if (size) {
    await user.click(within(dialog).getByRole('button', { name: new RegExp(String.raw`^${size} \$`) }));
  }
  for (let i = 1; i < quantity; i += 1) {
    await user.click(within(dialog).getByRole('button', { name: '+' }));
  }
  await user.click(within(dialog).getByRole('button', { name: /add to cart/i }));
}

/** Opens the Cart from the navbar and returns it. */
export async function openCart(user) {
  await user.click(screen.getByRole('button', { name: /open cart/i }));
  return screen.findByRole('dialog', { name: /your cart/i });
}

export function cartLines(cart) {
  return within(cart).queryAllByRole('listitem');
}
