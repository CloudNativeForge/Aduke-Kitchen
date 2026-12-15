// The rules and wording of an Order Request (see GLOSSARY.md): when it can be
// for, what the Customer must tell us, and how it reads in Aduke's email.
// Everything here works in the Customer's local time.
import { formatCad } from './money';

export const NOTICE_HOURS = 48;

const SUBTOTAL_NOTE = '(delivery fee, if any, confirmed by Aduke)';

// Hourly slots from 10 AM to 7 PM, so food arrives before 8 PM closing.
export const TIME_SLOTS = Array.from({ length: 10 }, (_, i) => {
  const hour = 10 + i;
  if (hour < 12) return { hour, label: `${hour} AM` };
  return { hour, label: `${hour === 12 ? 12 : hour - 12} PM` };
});

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export const emptyOrderRequestForm = {
  name: '',
  phone: '',
  email: '',
  fulfilment: '',
  address: '',
  town: '',
  date: '',
  hour: '',
  notes: '',
};

function parseDate(isoDate) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate || '');
  if (!match) return null;
  const [, y, m, d] = match.map(Number);
  const date = new Date(y, m - 1, d);
  return date.getMonth() === m - 1 ? date : null;
}

function toIsoDate(date) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function slotStart(isoDate, hour) {
  const date = parseDate(isoDate);
  return date && new Date(date.getFullYear(), date.getMonth(), date.getDate(), hour);
}

function earliestStart(now) {
  return new Date(now.getTime() + NOTICE_HOURS * 60 * 60 * 1000);
}

/** The time slots that can still be requested on `isoDate`, given `now`. */
export function availableSlots(isoDate, now) {
  if (!parseDate(isoDate)) return TIME_SLOTS;
  const earliest = earliestStart(now);
  return TIME_SLOTS.filter(({ hour }) => slotStart(isoDate, hour) >= earliest);
}

/** The first date (YYYY-MM-DD) that still has an available time slot. */
export function earliestRequestedDate(now) {
  const earliest = earliestStart(now);
  const day = new Date(earliest.getFullYear(), earliest.getMonth(), earliest.getDate());
  if (availableSlots(toIsoDate(day), now).length === 0) day.setDate(day.getDate() + 1);
  return toIsoDate(day);
}

/** e.g. "Friday 18 December 2026 at 2 PM" */
export function describeRequestedDate(isoDate, hour) {
  const date = parseDate(isoDate);
  const slot = TIME_SLOTS.find((s) => s.hour === Number(hour));
  if (!date || !slot) return '';
  return `${WEEKDAYS[date.getDay()]} ${date.getDate()} ${MONTHS[date.getMonth()]} ${date.getFullYear()} at ${slot.label}`;
}

// One "@", no spaces, and a dot inside the domain. Checked without a regex
// so no input can make it slow.
function looksLikeEmail(email) {
  const parts = email.split('@');
  if (parts.length !== 2 || /\s/.test(email)) return false;
  const [local, domain] = parts;
  const dot = domain.lastIndexOf('.');
  return local.length > 0 && dot > 0 && dot < domain.length - 1;
}

/** Returns { field: message } for every problem with the form; empty when it can be sent. */
export function validateOrderRequest(form, now) {
  const errors = {};
  if (!form.name.trim()) errors.name = 'Please enter your name.';
  if (form.phone.replace(/\D/g, '').length < 10) errors.phone = 'Please enter a phone number Aduke can call.';
  if (!looksLikeEmail(form.email.trim())) errors.email = 'Please enter a valid email address.';

  if (form.fulfilment !== 'Delivery' && form.fulfilment !== 'Pickup') {
    errors.fulfilment = 'Please choose Delivery or Pickup.';
  } else if (form.fulfilment === 'Delivery') {
    if (!form.address.trim()) errors.address = 'Please enter the delivery address.';
    if (!form.town) errors.town = 'Please choose your town.';
  }

  const tooSoon = `Please choose a date and time at least ${NOTICE_HOURS} hours from now.`;
  if (!parseDate(form.date)) {
    errors.date = 'Please choose a Requested Date.';
  } else if (availableSlots(form.date, now).length === 0) {
    errors.date = tooSoon;
  } else if (form.hour === '') {
    errors.hour = 'Please choose a time.';
  } else if (slotStart(form.date, Number(form.hour)) < earliestStart(now)) {
    errors.hour = tooSoon;
  }
  return errors;
}

/** What the Customer is asking for, in words shared by the email and the confirmation screen. */
export function summariseOrderRequest(cart, form) {
  const lines = cart.map((line) => ({
    label: line.size ? `${line.quantity} × ${line.name} (${line.size})` : `${line.quantity} × ${line.name}`,
    total: formatCad(line.price * line.quantity),
  }));
  const subtotal = cart.reduce((sum, line) => sum + line.price * line.quantity, 0);
  return {
    name: form.name.trim(),
    phone: form.phone.trim(),
    email: form.email.trim(),
    fulfilment: form.fulfilment,
    ...(form.fulfilment === 'Delivery' && { address: form.address.trim(), town: form.town }),
    requestedDate: describeRequestedDate(form.date, form.hour),
    lines,
    subtotal: formatCad(subtotal),
    notes: form.notes.trim(),
  };
}

/** The fields sent to Aduke's inbox for an Order Request. */
export function orderRequestEmail(summary) {
  return {
    subject: `Order Request from ${summary.name} for ${summary.requestedDate}`,
    name: summary.name,
    phone: summary.phone,
    email: summary.email,
    fulfilment: summary.fulfilment,
    ...(summary.fulfilment === 'Delivery' && { delivery_address: summary.address, town: summary.town }),
    requested_date: summary.requestedDate,
    items: summary.lines.map((line) => `${line.label}: ${line.total}`).join('\n'),
    estimated_subtotal: `${summary.subtotal} ${SUBTOTAL_NOTE}`,
    notes: summary.notes,
  };
}

/** A wa.me link that opens WhatsApp to `phone` with the Order Request pre-typed. */
export function orderRequestWhatsAppLink(summary, phone) {
  const lines = [
    "Hello Aduke, I've sent an Order Request from your website.",
    '',
    `Name: ${summary.name}`,
    `Phone: ${summary.phone}`,
    `Email: ${summary.email}`,
    `Fulfilment: ${summary.fulfilment}`,
    ...(summary.fulfilment === 'Delivery' ? [`Address: ${summary.address}, ${summary.town}`] : []),
    `Requested Date: ${summary.requestedDate}`,
    '',
    ...summary.lines.map((line) => `${line.label}: ${line.total}`),
    `Estimated subtotal: ${summary.subtotal} ${SUBTOTAL_NOTE}`,
    ...(summary.notes ? ['', `Notes: ${summary.notes}`] : []),
  ];
  return `https://wa.me/${phone.replace(/\D/g, '')}?text=${encodeURIComponent(lines.join('\n'))}`;
}
