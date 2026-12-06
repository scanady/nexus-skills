# Tally

Tally is a small invoicing app for solo freelancers and two-person studios. It lets you create and send invoices, keep a list of clients, and see who owes you what.

## Open it

No build step and no dependencies. Either:

- double-click `index.html`, or
- run `python3 -m http.server` in this folder and open `http://localhost:8000`.

Data lives in your browser's `localStorage` under `tally.v1`. A seed set of clients and invoices is loaded on first visit. Clear that key to start over. The app treats 2026-11-30 as today, so figures stay stable.

## Layout

```
index.html         Home
invoices.html      Invoice list
invoice.html       One invoice (?id=INV-0001)
new-invoice.html   Create an invoice
clients.html       Clients
settings.html      Settings
css/tokens.css     Colour, spacing, radius and type tokens
css/app.css        Styles
js/data.js         Seed data and localStorage store
js/api.js          Mock server (every call resolves after 400 to 1200 ms)
js/app.js          Shared shell, formatting helpers
js/pages/          One script per page
```
