import { screen, within } from '@testing-library/react';
import { renderApp, TEST_ACCESS_KEY } from './renderApp';
import { addToCart, openCart, cartLines } from './actions';

// Tuesday 15 December 2026, 9:00 AM local time
const NOW = new Date(2026, 11, 15, 9, 0);

async function fillCartAndOpenOrderRequest(user) {
  await addToCart(user, 'Jollof Rice', { size: 'Large', quantity: 2 });
  await addToCart(user, 'Puff Puff', { size: 'Small' });
  const cart = await openCart(user);
  await user.click(within(cart).getByRole('link', { name: /send order request/i }));
  return screen.findByRole('heading', { name: /send an order request/i });
}

async function fillCustomerDetails(user) {
  await user.type(screen.getByLabelText(/^name/i), 'Ada Obi');
  await user.type(screen.getByLabelText(/^phone/i), '905-555-0100');
  await user.type(screen.getByLabelText(/^email/i), 'ada@example.com');
}

async function choosePickup(user) {
  await user.click(screen.getByRole('radio', { name: /pickup/i }));
}

async function chooseDelivery(user, address, town) {
  await user.click(screen.getByRole('radio', { name: /delivery/i }));
  await user.type(screen.getByLabelText(/delivery address/i), address);
  await user.selectOptions(screen.getByLabelText(/town/i), town);
}

async function chooseRequestedDate(user, date, slot) {
  await user.type(screen.getByLabelText(/requested date/i), date);
  await user.selectOptions(screen.getByLabelText(/time/i), slot);
}

const sendButton = () => screen.getByRole('button', { name: /send order request/i });

test('a Pickup Order Request is emailed to Aduke, confirmed on screen, and empties the Cart', async () => {
  const { user, sentForms } = renderApp({ route: '/menu', now: NOW });
  await fillCartAndOpenOrderRequest(user);

  await fillCustomerDetails(user);
  await choosePickup(user);
  await chooseRequestedDate(user, '2026-12-18', '2 PM');
  await user.type(screen.getByLabelText(/notes/i), 'No pepper in the puff puff please');
  await user.click(sendButton());

  expect(await screen.findByRole('heading', { name: /order request sent/i })).toBeInTheDocument();
  expect(sentForms).toEqual([
    {
      access_key: TEST_ACCESS_KEY,
      from_name: "Aduke's Kitchen website",
      subject: 'Order Request from Ada Obi for Friday 18 December 2026 at 2 PM',
      name: 'Ada Obi',
      phone: '905-555-0100',
      email: 'ada@example.com',
      fulfilment: 'Pickup',
      requested_date: 'Friday 18 December 2026 at 2 PM',
      items: '2 × Jollof Rice (Large): $140.00 CAD\n1 × Puff Puff (Small): $25.00 CAD',
      estimated_subtotal: '$165.00 CAD (delivery fee, if any, confirmed by Aduke)',
      notes: 'No pepper in the puff puff please',
      replyto: 'ada@example.com',
      botcheck: false,
    },
  ]);

  expect(screen.getByText(/aduke will confirm by phone or email within 24 hours/i)).toBeInTheDocument();
  expect(screen.getByText(/nothing is charged until then/i)).toBeInTheDocument();
  expect(screen.getByText('Friday 18 December 2026 at 2 PM')).toBeInTheDocument();
  expect(screen.getByText('2 × Jollof Rice (Large)')).toBeInTheDocument();

  const cart = await openCart(user);
  expect(cartLines(cart)).toHaveLength(0);
});

test('the Cart offers a "Prefer to call?" link to Aduke', async () => {
  const { user } = renderApp({ route: '/menu', now: NOW });
  await addToCart(user, 'Jollof Rice', { size: 'Large' });
  const cart = await openCart(user);
  expect(within(cart).getByRole('link', { name: '+1 (437) 410-5630' })).toHaveAttribute('href', 'tel:+14374105630');
  expect(within(cart).getByText(/prefer to call/i)).toBeInTheDocument();
});

test('the Order Request form shows the Cart it will send', async () => {
  const { user } = renderApp({ route: '/menu', now: NOW });
  await fillCartAndOpenOrderRequest(user);
  const summary = screen.getByRole('region', { name: 'Your Cart' });
  expect(within(summary).getByText('2 × Jollof Rice (Large)')).toBeInTheDocument();
  expect(within(summary).getByText('1 × Puff Puff (Small)')).toBeInTheDocument();
  expect(within(summary).getByText('$165.00 CAD')).toBeInTheDocument();
});

test('missing or invalid details are reported and nothing is sent', async () => {
  const { user, sentForms } = renderApp({ route: '/menu', now: NOW });
  await fillCartAndOpenOrderRequest(user);

  await user.type(screen.getByLabelText(/^phone/i), '555');
  await user.type(screen.getByLabelText(/^email/i), 'not-an-email');
  await user.click(sendButton());

  expect(screen.getByText('Please enter your name.')).toBeInTheDocument();
  expect(screen.getByText('Please enter a phone number Aduke can call.')).toBeInTheDocument();
  expect(screen.getByText('Please enter a valid email address.')).toBeInTheDocument();
  expect(screen.getByText('Please choose a Requested Date.')).toBeInTheDocument();
  expect(sentForms).toHaveLength(0);
});

test('a time slot must be chosen', async () => {
  const { user, sentForms } = renderApp({ route: '/menu', now: NOW });
  await fillCartAndOpenOrderRequest(user);
  await fillCustomerDetails(user);
  await user.type(screen.getByLabelText(/requested date/i), '2026-12-18');
  await user.click(sendButton());
  expect(screen.getByText('Please choose a time.')).toBeInTheDocument();
  expect(sentForms).toHaveLength(0);
});

test('the Requested Date must be at least 48 hours away, with hourly slots from 10 AM to 7 PM', async () => {
  const { user, sentForms } = renderApp({ route: '/menu', now: NOW });
  await fillCartAndOpenOrderRequest(user);

  // 48 hours after Tuesday 9 AM is Thursday 9 AM: Thursday is the earliest date, every slot open.
  const dateInput = screen.getByLabelText(/requested date/i);
  expect(dateInput).toHaveAttribute('min', '2026-12-17');
  await user.type(dateInput, '2026-12-17');
  const slotLabels = within(screen.getByLabelText(/time/i)).getAllByRole('option').map((o) => o.textContent);
  expect(slotLabels).toEqual(['Choose a time', '10 AM', '11 AM', '12 PM', '1 PM', '2 PM', '3 PM', '4 PM', '5 PM', '6 PM', '7 PM']);

  // Wednesday is too soon, even if typed in by hand.
  await fillCustomerDetails(user);
  await user.clear(dateInput);
  await user.type(dateInput, '2026-12-16');
  expect(within(screen.getByLabelText(/time/i)).getAllByRole('option')).toHaveLength(1);
  await user.click(sendButton());
  expect(screen.getByText('Please choose a date and time at least 48 hours from now.')).toBeInTheDocument();
  expect(sentForms).toHaveLength(0);
});

test('late in the day, only slots 48 hours away are offered', async () => {
  // Tuesday 3:30 PM: Thursday from 4 PM onward is the earliest.
  const { user } = renderApp({ route: '/menu', now: new Date(2026, 11, 15, 15, 30) });
  await fillCartAndOpenOrderRequest(user);
  await user.type(screen.getByLabelText(/requested date/i), '2026-12-17');
  const slotLabels = within(screen.getByLabelText(/time/i)).getAllByRole('option').map((o) => o.textContent);
  expect(slotLabels).toEqual(['Choose a time', '4 PM', '5 PM', '6 PM', '7 PM']);
});

test('after 7 PM, the earliest Requested Date moves to the following day', async () => {
  // Tuesday 7:30 PM: Thursday 7:30 PM is past the last slot, so Friday is the earliest date.
  const { user } = renderApp({ route: '/menu', now: new Date(2026, 11, 15, 19, 30) });
  await fillCartAndOpenOrderRequest(user);
  expect(screen.getByLabelText(/requested date/i)).toHaveAttribute('min', '2026-12-18');
});

test('if sending fails, the form and Cart are kept and the Customer sees an error', async () => {
  const { user } = renderApp({ route: '/menu', now: NOW, web3forms: 'failure' });
  await fillCartAndOpenOrderRequest(user);
  await fillCustomerDetails(user);
  await choosePickup(user);
  await chooseRequestedDate(user, '2026-12-18', '2 PM');
  await user.click(sendButton());

  expect(await screen.findByRole('alert')).toHaveTextContent(/couldn't be sent/i);
  expect(screen.getByLabelText(/^name/i)).toHaveValue('Ada Obi');
  expect(screen.queryByRole('heading', { name: /order request sent/i })).not.toBeInTheDocument();
  const cart = await openCart(user);
  expect(cartLines(cart)).toHaveLength(2);
});

test('an Order Request cannot be sent twice while sending', async () => {
  const { user, sentForms } = renderApp({ route: '/menu', now: NOW });
  let finishSending;
  const realFetch = global.fetch;
  global.fetch = jest.fn((...args) => new Promise((resolve) => { finishSending = () => resolve(realFetch(...args)); }));

  await fillCartAndOpenOrderRequest(user);
  await fillCustomerDetails(user);
  await choosePickup(user);
  await chooseRequestedDate(user, '2026-12-18', '2 PM');
  await user.click(sendButton());
  const sending = screen.getByRole('button', { name: /sending/i });
  expect(sending).toBeDisabled();
  await user.click(sending);
  expect(global.fetch).toHaveBeenCalledTimes(1);

  finishSending();
  expect(await screen.findByRole('heading', { name: /order request sent/i })).toBeInTheDocument();
  expect(sentForms).toHaveLength(1);
});

test('the Order Request form has a spam honeypot hidden from people', async () => {
  const { user, container } = renderApp({ route: '/menu', now: NOW });
  await fillCartAndOpenOrderRequest(user);
  expect(container.querySelector('input[name="botcheck"]')).not.toBeVisible();
});

test('with an empty Cart, the Order Request page points back to the menu', () => {
  renderApp({ route: '/order-request', now: NOW });
  expect(screen.getByRole('heading', { name: /your cart is empty/i })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: /browse the menu/i })).toHaveAttribute('href', '/menu');
});

test('a Delivery Order Request includes the address and town in the email and on the confirmation', async () => {
  const { user, sentForms } = renderApp({ route: '/menu', now: NOW });
  await fillCartAndOpenOrderRequest(user);

  await fillCustomerDetails(user);
  await chooseDelivery(user, '12 Simcoe St N, Unit 4', 'Oshawa');
  await chooseRequestedDate(user, '2026-12-18', '2 PM');
  await user.click(sendButton());

  expect(await screen.findByRole('heading', { name: /order request sent/i })).toBeInTheDocument();
  expect(sentForms[0]).toMatchObject({
    fulfilment: 'Delivery',
    delivery_address: '12 Simcoe St N, Unit 4',
    town: 'Oshawa',
  });
  expect(screen.getByText('Delivery')).toBeInTheDocument();
  expect(screen.getByText('12 Simcoe St N, Unit 4, Oshawa')).toBeInTheDocument();
});

test('a Pickup Order Request asks for no address and tells the Customer when they get it', async () => {
  const { user, sentForms } = renderApp({ route: '/menu', now: NOW });
  await fillCartAndOpenOrderRequest(user);
  await choosePickup(user);

  expect(screen.queryByLabelText(/delivery address/i)).not.toBeInTheDocument();
  expect(screen.queryByLabelText(/town/i)).not.toBeInTheDocument();
  expect(screen.getByText(/pickup address is shared once aduke confirms/i)).toBeInTheDocument();

  await fillCustomerDetails(user);
  await chooseRequestedDate(user, '2026-12-18', '2 PM');
  await user.click(sendButton());
  await screen.findByRole('heading', { name: /order request sent/i });
  expect(sentForms[0]).not.toHaveProperty('delivery_address');
  expect(sentForms[0]).not.toHaveProperty('town');
});

test('Delivery without an address or town is reported and nothing is sent', async () => {
  const { user, sentForms } = renderApp({ route: '/menu', now: NOW });
  await fillCartAndOpenOrderRequest(user);
  await fillCustomerDetails(user);
  await user.click(screen.getByRole('radio', { name: /delivery/i }));
  await chooseRequestedDate(user, '2026-12-18', '2 PM');
  await user.click(sendButton());

  expect(screen.getByText('Please enter the delivery address.')).toBeInTheDocument();
  expect(screen.getByText('Please choose your town.')).toBeInTheDocument();
  expect(sentForms).toHaveLength(0);
});

test('the Customer must choose Delivery or Pickup', async () => {
  const { user, sentForms } = renderApp({ route: '/menu', now: NOW });
  await fillCartAndOpenOrderRequest(user);
  await fillCustomerDetails(user);
  await chooseRequestedDate(user, '2026-12-18', '2 PM');
  await user.click(sendButton());

  expect(screen.getByText('Please choose Delivery or Pickup.')).toBeInTheDocument();
  expect(sentForms).toHaveLength(0);
});

test('the town list covers Durham Region, with an option for addresses outside it', async () => {
  const { user } = renderApp({ route: '/menu', now: NOW });
  await fillCartAndOpenOrderRequest(user);
  await user.click(screen.getByRole('radio', { name: /delivery/i }));

  const towns = within(screen.getByLabelText(/town/i)).getAllByRole('option').map((o) => o.textContent);
  expect(towns).toEqual([
    'Choose your town',
    'Oshawa',
    'Whitby',
    'Ajax',
    'Pickering',
    'Clarington (Bowmanville/Courtice)',
    'Scugog',
    'Uxbridge',
    'Brock',
    'Other, outside Durham (Aduke will confirm)',
  ]);
});

test('after sending, the Customer can also send the Order Request to Aduke on WhatsApp', async () => {
  const { user, openedLinks } = renderApp({ route: '/menu', now: NOW });
  await fillCartAndOpenOrderRequest(user);
  await fillCustomerDetails(user);
  await chooseDelivery(user, '12 Simcoe St N, Unit 4', 'Oshawa');
  await chooseRequestedDate(user, '2026-12-18', '2 PM');
  await user.type(screen.getByLabelText(/notes/i), 'No pepper in the puff puff please');
  await user.click(sendButton());
  await screen.findByRole('heading', { name: /order request sent/i });

  await user.click(screen.getByRole('button', { name: /send on whatsapp/i }));

  expect(openedLinks).toHaveLength(1);
  const link = new URL(openedLinks[0]);
  expect(`${link.origin}${link.pathname}`).toBe('https://wa.me/14374105630');
  expect(link.searchParams.get('text')).toBe(
    [
      "Hello Aduke, I've sent an Order Request from your website.",
      '',
      'Name: Ada Obi',
      'Phone: 905-555-0100',
      'Email: ada@example.com',
      'Fulfilment: Delivery',
      'Address: 12 Simcoe St N, Unit 4, Oshawa',
      'Requested Date: Friday 18 December 2026 at 2 PM',
      '',
      '2 × Jollof Rice (Large): $140.00 CAD',
      '1 × Puff Puff (Small): $25.00 CAD',
      'Estimated subtotal: $165.00 CAD (delivery fee, if any, confirmed by Aduke)',
      '',
      'Notes: No pepper in the puff puff please',
    ].join('\n')
  );
});

test('the WhatsApp message for Pickup leaves out the address and empty notes', async () => {
  const { user, openedLinks } = renderApp({ route: '/menu', now: NOW });
  await fillCartAndOpenOrderRequest(user);
  await fillCustomerDetails(user);
  await choosePickup(user);
  await chooseRequestedDate(user, '2026-12-18', '2 PM');
  await user.click(sendButton());
  await screen.findByRole('heading', { name: /order request sent/i });

  await user.click(screen.getByRole('button', { name: /send on whatsapp/i }));

  const text = new URL(openedLinks[0]).searchParams.get('text');
  expect(text).toContain('Fulfilment: Pickup\nRequested Date: Friday 18 December 2026 at 2 PM');
  expect(text).not.toContain('Address:');
  expect(text).not.toContain('Notes:');
});

test('the same Menu Item and Size added twice is listed and sent as two lines', async () => {
  const consoleError = jest.spyOn(console, 'error');
  const { user, sentForms } = renderApp({ route: '/menu', now: NOW });
  await addToCart(user, 'Jollof Rice', { size: 'Large' });
  await addToCart(user, 'Jollof Rice', { size: 'Large' });
  const cart = await openCart(user);
  await user.click(within(cart).getByRole('link', { name: /send order request/i }));

  const summary = await screen.findByRole('region', { name: 'Your Cart' });
  expect(within(summary).getAllByText('1 × Jollof Rice (Large)')).toHaveLength(2);
  const keyWarnings = consoleError.mock.calls.filter(([message]) => String(message).includes('same key'));
  expect(keyWarnings).toEqual([]);

  await fillCustomerDetails(user);
  await choosePickup(user);
  await chooseRequestedDate(user, '2026-12-18', '2 PM');
  await user.click(sendButton());
  await screen.findByRole('heading', { name: /order request sent/i });
  expect(sentForms[0].items).toBe('1 × Jollof Rice (Large): $70.00 CAD\n1 × Jollof Rice (Large): $70.00 CAD');
  consoleError.mockRestore();
});

test('changing the date clears a time that is no longer offered, and asks for a new one', async () => {
  // Tuesday 3:30 PM: Thursday only offers 4 PM onward.
  const { user, sentForms } = renderApp({ route: '/menu', now: new Date(2026, 11, 15, 15, 30) });
  await fillCartAndOpenOrderRequest(user);
  await fillCustomerDetails(user);
  await choosePickup(user);
  await chooseRequestedDate(user, '2026-12-18', '10 AM');

  const dateInput = screen.getByLabelText(/requested date/i);
  await user.clear(dateInput);
  await user.type(dateInput, '2026-12-17');
  expect(screen.getByLabelText(/time/i)).toHaveValue('');

  await user.click(sendButton());
  expect(screen.getByText('Please choose a time.')).toBeInTheDocument();
  expect(sentForms).toHaveLength(0);
});

test.each(['ada@example', 'ada@.com', 'ada@example.', 'ada example@x.com', '@example.com', 'a@b@c.com'])(
  'an email like "%s" is reported as invalid',
  async (email) => {
    const { user } = renderApp({ route: '/menu', now: NOW });
    await fillCartAndOpenOrderRequest(user);
    await user.type(screen.getByLabelText(/^email/i), email);
    await user.click(sendButton());
    expect(screen.getByText('Please enter a valid email address.')).toBeInTheDocument();
  }
);
