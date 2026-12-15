import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, MessageCircle, Send } from 'lucide-react';
import { Card, CardContent } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Textarea } from '../components/ui/textarea';
import { Label } from '../components/ui/label';
import { useCart } from '../contexts/CartContext';
import { contactInfo, deliveryTowns } from '../mockData';
import { sendForm } from '../lib/web3forms';
import { Honeypot } from '../components/Honeypot';
import {
  availableSlots,
  earliestRequestedDate,
  emptyOrderRequestForm,
  NOTICE_HOURS,
  TIME_SLOTS,
  orderRequestEmail,
  orderRequestWhatsAppLink,
  summariseOrderRequest,
  validateOrderRequest,
} from '../lib/orderRequest';

function FieldError({ id, message }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-1 text-sm text-red-600">
      {message}
    </p>
  );
}

function SummaryList({ summary }) {
  return (
    <ul className="divide-y divide-gray-100">
      {summary.lines.map((line, index) => (
        <li key={index} className="flex justify-between py-2 text-gray-700">
          <span>{line.label}</span>
          <span className="font-medium">{line.total}</span>
        </li>
      ))}
      <li className="flex justify-between py-2 font-semibold text-gray-900">
        <span>Estimated subtotal</span>
        <span className="text-orange-600">{summary.subtotal}</span>
      </li>
    </ul>
  );
}

function Confirmation({ summary }) {
  return (
    <Card className="shadow-xl">
      <CardContent className="p-8 space-y-6">
        <div className="flex items-center gap-3">
          <CheckCircle2 className="h-8 w-8 text-green-600" />
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Order Request sent</h1>
        </div>
        <p className="text-gray-700">
          Thank you, {summary.name}. Aduke will confirm by phone or email within 24 hours. Nothing
          is charged until then.
        </p>
        <dl className="grid grid-cols-[auto,1fr] gap-x-4 gap-y-2 text-gray-700">
          <dt className="font-medium">Fulfilment</dt>
          <dd>{summary.fulfilment}</dd>
          {summary.fulfilment === 'Delivery' && (
            <>
              <dt className="font-medium">Address</dt>
              <dd>{`${summary.address}, ${summary.town}`}</dd>
            </>
          )}
          <dt className="font-medium">Requested Date</dt>
          <dd>{summary.requestedDate}</dd>
          {summary.notes && (
            <>
              <dt className="font-medium">Notes</dt>
              <dd>{summary.notes}</dd>
            </>
          )}
        </dl>
        <SummaryList summary={summary} />
        <p className="text-sm text-gray-500">Take a screenshot of this page to keep a record.</p>
        <div className="space-y-2">
          <p className="text-gray-700">Use WhatsApp? You can send your Order Request there too.</p>
          <Button
            type="button"
            variant="outline"
            className="w-full border-green-600 text-green-700 hover:bg-green-50"
            onClick={() =>
              window.open(orderRequestWhatsAppLink(summary, contactInfo.phone), '_blank', 'noopener,noreferrer')
            }
          >
            <MessageCircle className="h-5 w-5 mr-2" />
            Send on WhatsApp
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

const OrderRequest = () => {
  const { cart, clearCart } = useCart();
  const [form, setForm] = useState(emptyOrderRequestForm);
  const [botcheck, setBotcheck] = useState(false);
  const [errors, setErrors] = useState({});
  // 'idle' | 'sending' | 'sent' | 'failed'
  const [status, setStatus] = useState('idle');
  const [sentSummary, setSentSummary] = useState(null);

  const now = new Date();
  const slots = availableSlots(form.date, now);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => {
      const next = { ...prev, [name]: value };
      const hourStillOffered = availableSlots(next.date, new Date()).some((s) => String(s.hour) === String(next.hour));
      if (name === 'date' && !hourStillOffered) next.hour = '';
      return next;
    });
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (status === 'sending') return;
    const problems = validateOrderRequest(form, new Date());
    setErrors(problems);
    if (Object.keys(problems).length > 0) return;

    const summary = summariseOrderRequest(cart, form);
    setStatus('sending');
    try {
      await sendForm({ ...orderRequestEmail(summary), botcheck });
      setSentSummary(summary);
      setStatus('sent');
      clearCart();
    } catch {
      setStatus('failed');
    }
  };

  const fieldProps = (name) => ({
    id: name,
    name,
    value: form[name],
    onChange: handleChange,
    'aria-invalid': errors[name] ? true : undefined,
    'aria-describedby': errors[name] ? `${name}-error` : undefined,
    className: 'mt-2',
  });

  let content;
  if (status === 'sent' && sentSummary) {
    content = <Confirmation summary={sentSummary} />;
  } else if (cart.length === 0) {
    content = (
      <Card className="shadow-xl">
        <CardContent className="p-8 text-center space-y-4">
          <h1 className="text-2xl font-bold text-gray-900">Your Cart is empty</h1>
          <p className="text-gray-600">Add Menu Items from the menu, then send your Order Request.</p>
          <Link to="/menu">
            <Button className="bg-orange-600 hover:bg-orange-700">Browse the menu</Button>
          </Link>
        </CardContent>
      </Card>
    );
  } else {
    const summary = summariseOrderRequest(cart, form);
    content = (
      <Card className="shadow-xl">
        <CardContent className="p-8 space-y-8">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
              Send an <span className="text-orange-600">Order Request</span>
            </h1>
            <p className="mt-2 text-gray-600">
              Aduke reviews every request and confirms by phone or email. Nothing is charged now;
              any delivery fee is confirmed by Aduke.
            </p>
          </div>

          <section aria-label="Your Cart">
            <h2 className="text-lg font-semibold text-gray-900 mb-2">Your Cart</h2>
            <SummaryList summary={summary} />
          </section>

          <form onSubmit={handleSubmit} noValidate className="space-y-6">
            <div className="grid gap-6 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Label htmlFor="name">Name *</Label>
                <Input type="text" autoComplete="name" {...fieldProps('name')} />
                <FieldError id="name-error" message={errors.name} />
              </div>
              <div>
                <Label htmlFor="phone">Phone *</Label>
                <Input type="tel" autoComplete="tel" {...fieldProps('phone')} />
                <FieldError id="phone-error" message={errors.phone} />
              </div>
              <div>
                <Label htmlFor="email">Email *</Label>
                <Input type="email" autoComplete="email" {...fieldProps('email')} />
                <FieldError id="email-error" message={errors.email} />
              </div>
            </div>

            <fieldset aria-describedby={errors.fulfilment ? 'fulfilment-error' : undefined}>
              <legend className="text-sm font-medium">Delivery or Pickup *</legend>
              <div className="mt-2 flex gap-6">
                {['Delivery', 'Pickup'].map((option) => (
                  <label key={option} className="flex items-center gap-2 text-gray-700">
                    <input
                      type="radio"
                      name="fulfilment"
                      value={option}
                      checked={form.fulfilment === option}
                      onChange={handleChange}
                      className="h-4 w-4 accent-orange-600"
                    />
                    {option}
                  </label>
                ))}
              </div>
              <FieldError id="fulfilment-error" message={errors.fulfilment} />

              {form.fulfilment === 'Delivery' && (
                <div className="mt-4 grid gap-6 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <Label htmlFor="address">Delivery address *</Label>
                    <Input type="text" autoComplete="street-address" {...fieldProps('address')} />
                    <FieldError id="address-error" message={errors.address} />
                  </div>
                  <div className="sm:col-span-2">
                    <Label htmlFor="town">Town *</Label>
                    <select
                      {...fieldProps('town')}
                      className="mt-2 flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm"
                    >
                      <option value="">Choose your town</option>
                      {deliveryTowns.map((town) => (
                        <option key={town} value={town}>
                          {town}
                        </option>
                      ))}
                    </select>
                    <FieldError id="town-error" message={errors.town} />
                  </div>
                  <p className="sm:col-span-2 -mt-2 text-sm text-gray-500">
                    Any delivery fee is confirmed by Aduke with your Order Request.
                  </p>
                </div>
              )}
              {form.fulfilment === 'Pickup' && (
                <p className="mt-3 text-sm text-gray-600">
                  You collect your food from Aduke's Kitchen. The pickup address is shared once Aduke
                  confirms your Order Request.
                </p>
              )}
            </fieldset>

            <div className="grid gap-6 sm:grid-cols-2">
              <div>
                <Label htmlFor="date">Requested Date *</Label>
                <Input type="date" min={earliestRequestedDate(now)} {...fieldProps('date')} />
                <FieldError id="date-error" message={errors.date} />
              </div>
              <div>
                <Label htmlFor="hour">Time *</Label>
                <select
                  {...fieldProps('hour')}
                  className="mt-2 flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm"
                >
                  <option value="">Choose a time</option>
                  {slots.map((slot) => (
                    <option key={slot.hour} value={slot.hour}>
                      {slot.label}
                    </option>
                  ))}
                </select>
                <FieldError id="hour-error" message={errors.hour} />
              </div>
            </div>
            <p className="-mt-4 text-sm text-gray-500">
              Please allow at least {NOTICE_HOURS} hours. Times are between {TIME_SLOTS[0].label} and{' '}
              {TIME_SLOTS[TIME_SLOTS.length - 1].label}.
            </p>

            <div>
              <Label htmlFor="notes">Notes (allergies, special requests)</Label>
              <Textarea {...fieldProps('notes')} className="mt-2 min-h-24" />
            </div>

            <Honeypot checked={botcheck} onChange={setBotcheck} />

            {status === 'failed' && (
              <p role="alert" className="rounded-lg bg-red-50 p-4 text-red-800">
                Sorry, your Order Request couldn't be sent. Please try again, or call Aduke on{' '}
                {contactInfo.phone}.
              </p>
            )}

            <Button
              type="submit"
              disabled={status === 'sending'}
              className="w-full bg-orange-600 hover:bg-orange-700 active:bg-orange-800 text-white py-6 text-lg"
            >
              <Send className="h-5 w-5 mr-2" />
              {status === 'sending' ? 'Sending…' : 'Send Order Request'}
            </Button>
          </form>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pt-28 pb-16">
      <div className="mx-auto max-w-2xl px-4">{content}</div>
    </div>
  );
};

export default OrderRequest;
