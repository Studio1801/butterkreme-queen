# ButterKreme Queen

Website (`/`), pre-order page (`/order`) and Jackie's dashboard (`/owner`) for ButterKreme Queen Bakery, Irmo SC.

Practice build: nothing is charged and no email is sent. The menu, rules and orders live in the browser until Square and a database are connected.

- `assets/shop.js` is the one source for the menu, notice, daily limits, days off, today's switches and orders. Connecting Square means replacing the storage functions in this file.
- `assets/box.js` is the bakery box used in the "Fill your box" section and on the pre-order page.
- Dashboard tabs: **Pickups** (who is coming, what to make), **Menu** (price, notice, daily limit, sold out), **Website** (open or closed, message, days off, preview).
- Prices, limits and every notice except cinnamon buns (2 days) are samples until Jackie saves the item in the Menu tab. Only saved prices show on the homepage.
- `api/send-order-email.js` can send mail through Resend once the keys in `.env.example` are set. Nothing calls it yet.

Before launch: a login for `/owner`, a database, Square, real photos, real reviews.

The earlier version with custom cake orders is kept on the branch `custom-cakes-archive`.
