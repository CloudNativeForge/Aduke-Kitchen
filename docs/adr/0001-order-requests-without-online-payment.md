# Order Requests without online payment or a backend

Aduke cooks to order, often party-sized trays, and needs to check her capacity, the Requested Date and the delivery address before committing. So the website never takes payment or creates a final Order: it sends an **Order Request** by email (through a hosted form service, with an optional pre-filled WhatsApp message), and Aduke confirms it by phone or email, quotes any delivery fee, and is paid by Interac e-Transfer or at handover. This keeps the site a static frontend; the FastAPI + MongoDB backend in `backend/` is deliberately unused for ordering.

## Considered Options

- **Online checkout with Stripe**: rejected for now. It needs the backend running, refunds for requests Aduke declines, card fees, and a delivery fee calculated up front.
- **WhatsApp only**: rejected as the main channel because not every customer uses WhatsApp and the pre-filled message can be edited before sending. Kept as an optional extra.
