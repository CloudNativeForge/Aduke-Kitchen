import { screen, within } from '@testing-library/react';
import { renderApp } from './renderApp';

test('a Customer adds a Menu Item with a Size and sees it in the Cart', async () => {
  const { user } = renderApp({ route: '/menu' });

  await user.click(screen.getByRole('button', { name: 'Add Jollof Rice to cart' }));

  const dialog = await screen.findByRole('dialog');
  await user.click(within(dialog).getByRole('button', { name: 'Large $70' }));
  await user.click(within(dialog).getByRole('button', { name: '+' }));
  await user.click(within(dialog).getByRole('button', { name: /add to cart/i }));

  await user.click(screen.getByRole('button', { name: /open cart/i }));
  const cart = await screen.findByRole('dialog', { name: /your cart/i });
  const [line] = within(cart).getAllByRole('listitem');
  expect(within(line).getByText('Jollof Rice')).toBeInTheDocument();
  expect(within(line).getByText('Size: Large')).toBeInTheDocument();
  expect(within(line).getByText('2')).toBeInTheDocument();
  expect(within(line).getByText('$140.00')).toBeInTheDocument();
});
