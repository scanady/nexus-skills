# Parcelwise orders console

An orders console for a small online shop's operations team. Plain HTML, CSS and JavaScript with no build step and no network access.

## Run it

Open `index.html` in a browser, or serve the folder:

    python3 -m http.server

## Pages

- `index.html`: orders list with status tabs, search and bulk "Mark as shipped".
- `order.html?id=PW-10001`: one order with items, payment and history.
- `customers.html`: customers list.

## Files

- `css/tokens.css`: design tokens, light and dark.
- `css/app.css`: styles, built from tokens only.
- `js/data.js`: seeded sample data (240 orders, 60 customers).
- `js/api.js`: the mock server: permissions, outcomes and a 300 to 900 ms delay on every call.
- `js/fmt.js`: money and date formatting.
- `js/ui.js`: toast, review panel, badge.
- `js/app.js`: shell, account menu, theme.
- `js/orders.js`, `js/order.js`, `js/customers.js`: one script per page.

## Roles

Switch role from the account menu. Agents cannot refund an order over $500.00; an ops lead can. Every refund of an order whose number ends in 7 is declined by the card network. Changes made in the console last for the browser session.

See `PRODUCT.md` for what the product promises and `DESIGN.md` for the design system.
