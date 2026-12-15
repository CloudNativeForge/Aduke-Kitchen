import { screen } from '@testing-library/react';
import { renderApp, TEST_ACCESS_KEY } from './renderApp';

async function fillContactForm(user) {
  await user.type(screen.getByLabelText(/name/i), 'Ada Obi');
  await user.type(screen.getByLabelText(/email/i), 'ada@example.com');
  await user.type(screen.getByLabelText(/phone/i), '905-555-0100');
  await user.type(screen.getByLabelText(/message/i), 'Do you cater for 80 guests?');
}

test('an Enquiry is sent to Aduke with Reply going to the Customer', async () => {
  const { user, sentForms } = renderApp({ route: '/contact' });

  await fillContactForm(user);
  await user.click(screen.getByRole('button', { name: /send enquiry/i }));

  expect(await screen.findByText(/enquiry sent/i)).toBeInTheDocument();
  expect(sentForms).toEqual([
    {
      access_key: TEST_ACCESS_KEY,
      subject: 'Enquiry from Ada Obi',
      from_name: "Aduke's Kitchen website",
      name: 'Ada Obi',
      email: 'ada@example.com',
      phone: '905-555-0100',
      message: 'Do you cater for 80 guests?',
      replyto: 'ada@example.com',
      botcheck: false,
    },
  ]);
  expect(screen.getByLabelText(/name/i)).toHaveValue('');
  expect(screen.getByLabelText(/message/i)).toHaveValue('');
});

test.each([
  ['Web3Forms rejects it', { web3forms: 'failure' }],
  ['the network is down', { web3forms: 'networkError' }],
  ['no access key is configured', { accessKey: null }],
])('when %s, the Customer sees an error and keeps their Enquiry', async (_, options) => {
  const { user } = renderApp({ route: '/contact', ...options });

  await fillContactForm(user);
  await user.click(screen.getByRole('button', { name: /send enquiry/i }));

  expect(await screen.findByRole('alert')).toHaveTextContent(/couldn't be sent/i);
  expect(screen.queryByText(/enquiry sent/i)).not.toBeInTheDocument();
  expect(screen.getByLabelText(/message/i)).toHaveValue('Do you cater for 80 guests?');
});

test('the contact form cannot be sent twice while sending', async () => {
  const { user, sentForms } = renderApp({ route: '/contact' });
  let finishSending;
  const realFetch = global.fetch;
  global.fetch = jest.fn((...args) => new Promise((resolve) => { finishSending = () => resolve(realFetch(...args)); }));

  await fillContactForm(user);
  await user.click(screen.getByRole('button', { name: /send enquiry/i }));
  const sendingButton = screen.getByRole('button', { name: /sending/i });
  expect(sendingButton).toBeDisabled();
  await user.click(sendingButton);
  expect(global.fetch).toHaveBeenCalledTimes(1);

  finishSending();
  expect(await screen.findByText(/enquiry sent/i)).toBeInTheDocument();
  expect(sentForms).toHaveLength(1);
});

test('the contact form has a spam honeypot hidden from people', () => {
  const { container } = renderApp({ route: '/contact' });
  const honeypot = container.querySelector('input[name="botcheck"]');
  expect(honeypot).not.toBeVisible();
});
