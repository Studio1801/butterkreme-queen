# ButterKreme Queen

Website (`/`), pre-order page (`/order`) and Jackie's dashboard (`/owner`) for ButterKreme Queen Bakery, Irmo SC.

Practice build: nothing is charged and no email is sent. The menu, rules and orders live in the browser until Square and a database are connected.

- `assets/shop.js` is the one source for the menu, notice, daily limits, days off, today's switches and orders. Connecting Square means replacing the storage functions in this file.
- `assets/content.js` is the one source for everything else on the website: words, pictures, videos, reviews, hours, contact details, the counter menu and catering. Pictures and videos added in the dashboard are kept in the browser (IndexedDB) until there is real storage. `assets/edit.js` only loads inside the dashboard's preview (`/?edit`).
- `assets/box.js` draws the bakery box: a still picture in "Pre-order now" on the homepage, and beside "Your order" on the pre-order page. It only shows the order, it is not a control.
- Dashboard tabs: **Pre-order** with three tabs, *Orders* (one board: a column for each pickup day, or a month calendar, with what to bake added up in pieces; move or cancel an order, print; orders only come from the website once they are paid for; marking orders picked up and items made is parked at commit ea6d467), *Menu Items* (name, description, price, seasonal by month or between two dates, hide for now, private notes) and *Scheduling and Availability* (calendar, pickup days, days off, how far ahead to order, default quantity per item, what is ordered and left for each day, and sold out, one day at a time), and every change opens a check (now, after, what it does) before it is saved; **Website** (an editor beside the real page: tap a part to change it, live preview from a draft, a summary before saving, the last 12 versions kept. Covers today's switches, opening hours, one-day hours, the top of the page, videos, reviews, What we bake, the pre-order sign, celebration cakes, and contact details); **Menu** (`#counter`, what is sold at the bakery) and **Catering**, which are the same editor opened on their own part and share its draft. The usual order in advance is 7 days. Parked: monthly menus and flavors right now (commit b66b67c), the older order board with five statuses and financials (tag `order-tracking`, commit 59f2567). Orders already in are never canceled or changed by the dashboard: a change that no longer fits one shows a stop sign with the customer, and the order stays listed on the Orders and Scheduling pages until it is marked sorted. People can order up to 2 months ahead by default (`far`). When Square is connected, the server has to check the day and the stock again right before taking payment.
- `assets/popup.js` shows the pop-ups she makes under **Pop-up** (`pops` in content.js): news and offers on the website, instructions on the order page. One at a time, the first in her order that fits its page and dates. Seen pop-ups are remembered in the visitor's browser (`bkq-pop-seen`), a changed one counts as new, and `?pop=ID` always shows that one. The one ready-made pop-up is off until she turns it on.
- FAQ (`faq.list` in content.js) holds the answers from Jackie's current Menu & FAQ page. Facebook, Instagram, TikTok and email addresses in an answer become links. Notice is 7 days for everything except cinnamon buns and chewies, which need 2.
- Pre-order names, prices and the 7 days are from Jackie's 2027 menu. The default quantities and 10 orders a day are samples until she sets them.
- `api/send-order-email.js` can send mail through Resend once the keys in `.env.example` are set. Nothing calls it yet.

Before launch: a login for `/owner` (it shows customer names and phone numbers), a database, Square, real photos.

The earlier version with custom cake orders is kept on the branch `custom-cakes-archive`.

All ordering happens on `/order`, and it starts with the pickup day. Links there can name an item: `/order?for=cinnamon`. The steps run in one line: day, treats, the order, name and number, pay (on a computer the order and the pay button stay on the right). Days that are too soon for part of the menu say so (`BKQ.early`), every limit is explained where it happens, and "Switch to" offers the closest day that works for the whole order. The thank-you page has a calendar file and directions. It opens clean every time, with no day chosen and nothing added; only someone who steps back from Square's payment page gets their order back. There are no pickup times: people come any time the bakery is open that day.

Catering is shown on the homepage and ordered by call or text. An online version (flavors, a week's notice) was built in commit f1fee50 and taken out for now.

Preview link that never changes: https://butterkreme-queen-git-preorders-studio1801.vercel.app (always the newest push to `preorders`).


## Pre-order menu
The pre-order menu in `assets/shop.js` (`PRE` sections in `DEF`) follows Jackie's "2027 Online Preorder Menu" (Dec 27, 2026): names, counts, prices and 7 days' notice for everything. The red velvet chewie platter price ($48) is marked "proposed" on her list. Order slots per day (10) and the stock numbers are samples until she sets them. Everything else on the website menu is sold at the counter only.

## Square test checkout (preview only, sandbox only)

Same method as Grandma Vera's, without the item and stock sync. `api/pay.js` checks the order against her own menu and rules (`api/_shop.js` reads `assets/content.js` and `assets/shop.js`), `api/_square.js` makes Square's checkout page, and customers come back to `/order?paid=ID`. An order only counts once Square itself says it is paid.

- Vercel settings, Preview only: `SQUARE_ACCESS_TOKEN` (secret) and `SQUARE_LOCATION_ID`, both from the app's Sandbox side. Without them the order page keeps taking practice orders. It never switches on for the live site.
- Two people paying for the last one in the same second: once an order is held, `api/pay.js` looks again (`stillFits`). Whoever's hold was there first keeps it, and the other is stopped before they see Square.
- Refunds are only made in Square. The dashboard reads them (`refunded` in `api/_square.js`), marks the order Refunded and takes it out of what to bake. There is no refund button, on purpose.
- `api/orders.js` lists paid website orders from Square, and the dashboard asks for them every 15 seconds while it is open. So an order arrives even if the customer pays and never comes back. It holds names and phone numbers: keep it off the live site until the dashboard has its own login.
- Stock between customers: the order page and the last check before payment both count every website order in Square (`webOrders`). Someone on the payment page holds their treats for 15 minutes. A page left open longer is closed before the next person buys. `?booked=1` gives amounts only, no names or numbers.
- **Database** (Neon Postgres, `api/_db.js`): menu, prices, stock, days, website words, Jackie's notes and her changes to orders. Payments always come from Square, and what is left is worked out each time, never saved. The dashboard (`api/dash.js`) sends only what changed (`assets/sync.js`), so two devices don't wipe out each other's work, and every save keeps the version before it in `bkq_history`. The database holds everything Jackie can edit, starting with the original menu and website words (`start()` in `api/_shop.js` puts in whatever is missing); the copy in the code is only the backup. So once a word is in the database, changing it in the code no longer changes the site: use the dashboard. Pages load the saved menu from `/api/state`, which Vercel keeps until something is saved.
- **Login**: two passwords in Vercel, 8 characters or more each. `OWNER_PASSWORD` is Jackie's. `ADMIN_PASSWORD` is Studio 1801's and optional; it opens the same dashboard. Signing in lasts 30 days. Changing one signs out only the people who used that one. Eight wrong tries means a 15 minute wait.
- Without `DATABASE_URL` everything works as a practice version in the browser, as before.
- Still to do, once orders are stored: the webhook, 15-minute holds on unpaid orders, and the private link Jackie uses to connect her own Square (`api/square-connect.js` in Studio1801/grandma-veras).
