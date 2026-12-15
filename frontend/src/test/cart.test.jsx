import { screen, within } from '@testing-library/react';
import { renderApp } from './renderApp';
import { addToCart, openCart, cartLines } from './actions';

test('a Customer adds a Menu Item with a Size and sees it in the Cart', async () => {
  const { user } = renderApp({ route: '/menu' });

  await addToCart(user, 'Jollof Rice', { size: 'Large', quantity: 2 });

  const cart = await openCart(user);
  const [line] = cartLines(cart);
  expect(within(line).getByText('Jollof Rice')).toBeInTheDocument();
  expect(within(line).getByText('Size: Large')).toBeInTheDocument();
  expect(within(line).getByText('2')).toBeInTheDocument();
  expect(within(line).getByText('$140.00 CAD')).toBeInTheDocument();
});

test('the Cart is still there after the page reloads', async () => {
  const first = renderApp({ route: '/menu' });
  await addToCart(first.user, 'Jollof Rice', { size: 'Large', quantity: 2 });
  await addToCart(first.user, 'Puff Puff', { size: 'Small' });
  first.unmount();

  const { user } = renderApp({ route: '/menu' });
  const cart = await openCart(user);
  const lines = cartLines(cart);
  expect(lines).toHaveLength(2);
  expect(within(lines[0]).getByText('Jollof Rice')).toBeInTheDocument();
  expect(within(lines[0]).getByText('Size: Large')).toBeInTheDocument();
  expect(within(lines[0]).getByText('2')).toBeInTheDocument();
  expect(within(lines[1]).getByText('Puff Puff')).toBeInTheDocument();
  expect(within(lines[1]).getByText('Size: Small')).toBeInTheDocument();
});

test('changing quantities, removing lines and clearing the Cart are remembered after a reload', async () => {
  const first = renderApp({ route: '/menu' });
  await addToCart(first.user, 'Jollof Rice', { size: 'Large', quantity: 2 });
  await addToCart(first.user, 'Puff Puff', { size: 'Small' });
  let cart = await openCart(first.user);
  await first.user.click(within(cartLines(cart)[0]).getByRole('button', { name: 'Decrease quantity' }));
  await first.user.click(within(cart).getByRole('button', { name: 'Remove Puff Puff from cart' }));
  first.unmount();

  const second = renderApp({ route: '/menu' });
  cart = await openCart(second.user);
  const lines = cartLines(cart);
  expect(lines).toHaveLength(1);
  expect(within(lines[0]).getByText('Jollof Rice')).toBeInTheDocument();
  expect(within(lines[0]).getByText('1')).toBeInTheDocument();
  await second.user.click(within(cart).getByRole('button', { name: 'Clear cart' }));
  second.unmount();

  const { user } = renderApp({ route: '/menu' });
  cart = await openCart(user);
  expect(cartLines(cart)).toHaveLength(0);
  expect(within(cart).getByText('Your cart is empty')).toBeInTheDocument();
});

test('an unreadable saved Cart gives an empty Cart instead of an error', async () => {
  window.localStorage.setItem('adukes-kitchen:cart', '{not json');
  const { user } = renderApp({ route: '/menu' });
  const cart = await openCart(user);
  expect(within(cart).getByText('Your cart is empty')).toBeInTheDocument();
});

test('the Cart shows an estimated subtotal in CAD and says nothing is charged now', async () => {
  const { user } = renderApp({ route: '/menu' });
  await addToCart(user, 'Jollof Rice', { size: 'Large', quantity: 2 });
  await addToCart(user, 'Puff Puff', { size: 'Small' });

  const cart = await openCart(user);
  expect(within(cart).getByText('Estimated subtotal')).toBeInTheDocument();
  expect(within(cart).getByText('$165.00 CAD')).toBeInTheDocument();
  expect(
    within(cart).getByText('Delivery fee, if any, is confirmed by Aduke. Nothing is charged now.')
  ).toBeInTheDocument();
  expect(within(cartLines(cart)[0]).getByText('$140.00 CAD')).toBeInTheDocument();
});
