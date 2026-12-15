// Sends a form to Aduke's inbox through Web3Forms (https://web3forms.com).
// The access key is public by design and is read from the
// REACT_APP_WEB3FORMS_ACCESS_KEY build variable. The Customer's `email` is
// also sent as `replyto`, so Aduke's Reply goes straight to the Customer.

const SUBMIT_URL = 'https://api.web3forms.com/submit';
const FROM_NAME = "Aduke's Kitchen website";

export class SendFailedError extends Error {}

/**
 * Sends `fields` (must include `subject`) and resolves when Web3Forms accepts
 * them. Rejects with SendFailedError on any failure, including a missing key.
 * `botcheck` is the honeypot value: true when a bot ticked the hidden box.
 */
export async function sendForm({ botcheck = false, ...fields }) {
  const accessKey = process.env.REACT_APP_WEB3FORMS_ACCESS_KEY;
  if (!accessKey) {
    if (process.env.NODE_ENV === 'development') {
      console.warn('REACT_APP_WEB3FORMS_ACCESS_KEY is not set, so forms cannot be sent.');
    }
    throw new SendFailedError('Missing Web3Forms access key');
  }

  let result;
  try {
    const response = await fetch(SUBMIT_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        access_key: accessKey,
        from_name: FROM_NAME,
        ...fields,
        ...(fields.email && { replyto: fields.email }),
        botcheck,
      }),
    });
    result = await response.json();
  } catch (error) {
    throw new SendFailedError(error.message);
  }
  if (result?.success !== true) {
    throw new SendFailedError(result?.message || 'Web3Forms rejected the form');
  }
}
