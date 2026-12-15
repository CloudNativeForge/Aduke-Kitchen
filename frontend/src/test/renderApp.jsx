import React from 'react';
import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../App';

export const TEST_ACCESS_KEY = 'test-access-key';
export const WEB3FORMS_URL = 'https://api.web3forms.com/submit';

// Response bodies follow Web3Forms' documented shape: { success, message }.
const web3formsResponses = {
  success: { status: 200, body: { success: true, message: 'Email sent successfully!' } },
  failure: { status: 400, body: { success: false, message: 'Invalid access key' } },
  networkError: null,
};

/**
 * Renders the whole app the way a Customer sees it, faking only the edges:
 * the Web3Forms submit call, opening WhatsApp links, and the clock.
 *
 * Returns the user-event instance, every form body sent to Web3Forms,
 * and every URL opened in a new window.
 */
export function renderApp({ route = '/', now, web3forms = 'success', accessKey = TEST_ACCESS_KEY } = {}) {
  if (accessKey) process.env.REACT_APP_WEB3FORMS_ACCESS_KEY = accessKey;
  else delete process.env.REACT_APP_WEB3FORMS_ACCESS_KEY;

  if (now) {
    jest.useFakeTimers('modern');
    jest.setSystemTime(new Date(now));
  }

  const sentForms = [];
  const outcome = web3formsResponses[web3forms];
  global.fetch = jest.fn(async (url, options = {}) => {
    if (url !== WEB3FORMS_URL) throw new Error(`Unexpected fetch to ${url}`);
    sentForms.push(JSON.parse(options.body));
    if (!outcome) throw new TypeError('Failed to fetch');
    return { ok: outcome.status < 400, status: outcome.status, json: async () => outcome.body };
  });

  const openedLinks = [];
  window.open = jest.fn((url) => {
    openedLinks.push(url);
    return null;
  });

  window.history.pushState({}, '', route);
  const user = userEvent.setup(now ? { advanceTimers: jest.advanceTimersByTime } : {});
  const utils = render(<App />);

  return { user, sentForms, openedLinks, ...utils };
}
