import { screen, within } from '@testing-library/react';
import { renderApp } from './renderApp';

test('the navbar "Order Now" button takes the Customer to the menu', async () => {
  const { user } = renderApp({ route: '/about' });
  const navbar = screen.getByRole('navigation');

  await user.click(within(navbar).getByRole('link', { name: /order now/i }));

  expect(await screen.findByRole('button', { name: 'Add Jollof Rice to cart' })).toBeInTheDocument();
  expect(window.location.pathname).toBe('/menu');
});

test('the mobile menu "Order Now" button takes the Customer to the menu and closes the menu', async () => {
  const { user } = renderApp({ route: '/about' });
  const navbar = screen.getByRole('navigation');

  await user.click(within(navbar).getByRole('button', { name: /open menu/i }));
  const orderNowLinks = within(navbar).getAllByRole('link', { name: /order now/i });
  expect(orderNowLinks).toHaveLength(2);
  await user.click(orderNowLinks[1]);

  expect(window.location.pathname).toBe('/menu');
  expect(within(navbar).getAllByRole('link', { name: /order now/i })).toHaveLength(1);
});
