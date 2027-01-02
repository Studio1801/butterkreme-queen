# ButterKreme Queen

Website (`/`), pre-order page (`/order`) and Jackie's dashboard (`/owner`) for ButterKreme Queen Bakery, Irmo SC.

Practice build: nothing is charged and no email is sent. The menu, rules and orders live in the browser until Square and a database are connected.

- `assets/shop.js` is the one source for the menu, notice, daily limits, days off, today's switches and orders. Connecting Square means replacing the storage functions in this file.
- `assets/content.js` is the one source for everything else on the website: words, pictures, videos, reviews, hours, contact details, the counter menu and catering. Pictures and videos added in the dashboard are kept in the browser (IndexedDB) until there is real storage. `assets/edit.js` only loads inside the dashboard's preview (`/?edit`).
- The order page has two looks. Computers and tablets: a calendar, then the menu part by part in big photos, with the order beside it. Phones (700px and under): days to swipe, then one list of treats going down. `assets/img/order-treats.webp` is the picture on the thank-you page: her own photos put together.
- Dashboard tabs: **Pre-order** with three tabs, *Orders* (one board: a column for each pickup day, or a month calendar, with what to bake added up in pieces; move an order, print; orders are canceled by refunding them in Square, not here; orders only come from the website once they are paid for; marking orders picked up and items made is parked at commit ea6d467), *Menu Items* (name, description, price, seasonal by month or between two dates, hide for now, private notes) and *Scheduling and Availability* (calendar, pickup days, days off, how far ahead to order, default quantity per item, what is ordered and left for each day, and sold out, one day at a time), and every change opens a check (now, after, what it does) before it is saved; **Website** (an editor beside the real page: tap a part to change it, live preview from a draft, a summary before saving, the last 12 versions kept. Covers today's switches, opening hours, one-day hours, the top of the page, videos, reviews, What we bake, the pre-order sign, celebration cakes, and contact details); **Menu** (`#counter`, what is sold at the bakery) and **Catering**, which are the same editor opened on their own part and share its draft. The usual order in advance is 7 days. Parked: monthly menus and flavors right now (commit b66b67c), the older order board with five statuses and financials (tag `order-tracking`, commit 59f2567). Orders already in are never canceled or changed by the dashboard: a change that no longer fits one shows a stop sign with the customer, and the order stays listed on the Orders and Scheduling pages until it is marked sorted. People can order up to 2 months ahead by default (`far`). When Square is connected, the server has to check the day and the stock again right before taking payment.
- `assets/popup.js` shows the pop-ups she makes under **Pop-up** (`pops` in content.js): news and offers on the website, instructions on the order page. One at a time, the first in her order that fits its page and dates. Seen pop-ups are remembered in the visitor's browser (`bkq-pop-seen`), a changed one counts as new, and `?pop=ID` always shows that one. The one ready-made pop-up is off until she turns it on.
- FAQ (`faq.list` in content.js) holds the answers from Jackie's current Menu & FAQ page. Facebook, Instagram, TikTok and email addresses in an answer become links. Notice is 7 days for everything except cinnamon buns and chewies, which need 2.
- Pre-order names, prices and the 7 days are from Jackie's 2027 menu. The default quantities and 10 orders a day are samples until she sets them.
- `api/send-order-email.js` can send mail through Resend once the keys in `.env.example` are set. Nothing calls it yet. It only works for someone signed in to the dashboard, 30 emails in 15 minutes at most.

Before launch: a login for `/owner` (it shows customer names and phone numbers), a database, Square, real photos.

The earlier version with custom cake orders is kept on the branch `custom-cakes-archive`.

All ordering happens on `/order`, and it starts with the pickup day. Links there can name an item: `/order?for=cinnamon`. The steps run in one line: day, treats, the order, name and number, pay (on a computer the order and the pay button stay on the right). Days that are too soon for part of the menu say so (`BKQ.early`), every limit is explained where it happens, and "Switch to" offers the closest day that works for the whole order. The thank-you page has a calendar file and directions. It opens clean every time, with no day chosen and nothing added; only someone who steps back from Square's payment page gets their order back. There are no pickup times: people come any time the bakery is open that day.

Catering is shown on the homepage and ordered by call or text. An online version (flavors, a week's notice) was built in commit f1fee50 and taken out for now.

Preview link that never changes: https://butterkreme-queen-git-preorders-studio1801.vercel.app (always the newest push to `preorders`).


## The pages, and Google

- The pages are in `api/_pages` and are sent by `api/_page.js` (through `/api/state?p=home`, because Vercel's free plan allows 12 functions and we have 12). Her newest menu, prices, words, reviews and hours are already in the page when it arrives, so Google reads what customers see. A save in the dashboard throws the old copy away.
- `assets/parts.js` draws those parts, on the server and in the browser. Change a menu row, review card or question there, once.
- If the database is away, the pages still open, with the words the site started with.
- Each page names its own main address, and `/sitemap.xml` and `/robots.txt` list them. The address is the client's own domain as soon as Vercel has one. On vercel.app everything is marked noindex (`vercel.json`), and that stops by itself on her domain.
- The bakery details for Google (address, phone, hours, days off) come from the dashboard. Never put a rating in them.

## Pre-order menu
The pre-order menu in `assets/shop.js` (`PRE` sections in `DEF`) follows Jackie's "2027 Online Preorder Menu" (Dec 27, 2026): names, counts, prices and 7 days' notice for everything. The red velvet chewie platter price ($48) is marked "proposed" on her list. Order slots per day (10) and the stock numbers are samples until she sets them. Everything else on the website menu is sold at the counter only.

## Jackie's own Square

Which Square the checkout uses is decided in `pick()` in `api/_square.js`: test Square until real payments are switched on, and only the live site can switch them on. After that it never goes back to test. If her Square is disconnected, paused or can't be reached, online ordering is closed and customers are asked to call.

- **Settings**, in Vercel, Production only: `SQUARE_APP_ID` and `SQUARE_APP_SECRET`, from the app "ButterKreme Queen - Studio 1801" > Production. Redirect URL in that app (OAuth > Production): `https://<live domain>/api/square-connect`. It must match exactly.
- **Connect**: sign in to the dashboard as admin, press "Square", make her link and text it. It works for 7 days (`api/square-connect.js`). Never press Allow yourself, or it connects your Square. If that happens: Square > Disconnect.
- **Go live**: Square > choose the location > "Turn on real payments". Check the shop's name first. Then place one real order and have Jackie refund it.
- Her access is kept encrypted in `bkq_square`, with a key made from `SQUARE_APP_SECRET`. If that secret changes, she has to press Allow again. It lasts 30 days and is renewed every week by a daily check (`api/square-renew.js`, `crons` in vercel.json), and also when it is used and older than 8 days.
- We ask for PAYMENTS_READ because the dashboard and the stock check look up refunds. We don't ask to change items or stock.
- `bkq_weborders` keeps Square's numbers of our orders, without names. Her Square also holds every sale in the shop, so orders are looked up by number and never by searching.
- To try the Allow page on a preview: the app's Sandbox ID and secret plus `SQUARE_APP_ENV=sandbox`, for Preview only.
- Sales tax is not added yet. Ask Jackie first.

## Square test checkout (sandbox)

Same method as Grandma Vera's, without the item and stock sync. `api/pay.js` checks the order against her own menu and rules (`api/_shop.js` reads `assets/content.js` and `assets/shop.js`), `api/_square.js` makes Square's checkout page, and customers come back to `/order?paid=ID`. An order only counts once Square itself says it is paid.

- Vercel settings: `SQUARE_ACCESS_TOKEN` (secret) and `SQUARE_LOCATION_ID`, both from the app's Sandbox side. Without them the order page keeps taking practice orders. Until real payments are switched on, no real card can be charged anywhere.
- One address can open 15 checkouts in 15 minutes. Each one holds its treats, so without a limit one person could block a whole day.
- Two people paying for the last one in the same second: once an order is held, `api/pay.js` looks again (`stillFits`). Whoever's hold was there first keeps it, and the other is stopped before they see Square.
- Refunds are only made in Square. The dashboard reads them (`refunded` in `api/_square.js`), marks the order Refunded and takes it out of what to bake. There is no refund button, on purpose.
- `api/orders.js` lists paid website orders from Square, and the dashboard asks for them every 15 seconds while it is open. So an order arrives even if the customer pays and never comes back. It holds names and phone numbers, so it needs an approved device, the login and the database. If one is missing it shows nothing.
- Stock between customers: the order page and the last check before payment both count every website order in Square (`webOrders`). Someone on the payment page holds their treats for 15 minutes. A page left open longer is closed before the next person buys. `?booked=1` gives amounts only, no names or numbers.
- **Database** (Neon Postgres, `api/_db.js`): menu, prices, stock, days, website words, Jackie's notes and her changes to orders. Payments always come from Square, and what is left is worked out each time, never saved. The dashboard (`api/dash.js`) sends only what changed (`assets/sync.js`), so two devices don't wipe out each other's work, and every save keeps the version before it in `bkq_history`. The database holds everything Jackie can edit, starting with the original menu and website words (`start()` in `api/_shop.js` puts in whatever is missing); the copy in the code is only the backup. So once a word is in the database, changing it in the code no longer changes the site: use the dashboard. Pages load the saved menu from `/api/state`, which Vercel keeps until something is saved.
- **Login**: ours is the username `admin` with `ADMIN_PASSWORD` from Vercel. Jackie starts with `butterkremequeen123` and `OWNER_PASSWORD` from Vercel, and the dashboard makes her choose her own username and password before she sees anything. Hers is kept scrambled in the table `bkq_login`. If she forgets it, sign in as admin, press "Jackie's login" at the bottom, and reset it. Signing in lasts 30 days. Signing out, a login that runs out, a reset and a removed device all take customers' details out of the browser. While she is signed in, orders are only kept in that tab (`sessionStorage`). Eight wrong tries means a 15 minute wait. The preview and the live site share one database, so they share her login too.
- **Approved devices** (`api/_device.js`): `/owner` only opens on a phone or computer we approved. Everyone else gets the same "Page not found" as any wrong address, and every private route answers 404. The page itself is `api/_owner.html`, sent by `api/owner.js`.
  - One link (`/join`) and one code for everybody, and neither runs out. The code is `DEVICE_KEY` in Vercel (20 characters or more), typed once per browser. It is never in the link or on the page. After that the person signs in as usual. Without `DEVICE_KEY` nobody new can get in.
  - Sign in as admin and press "Approved devices" at the bottom for the list, the link to copy, and Remove. Removing a device cuts it off right away, but anyone who still has the code can approve it again: change `DEVICE_KEY` too if that person shouldn't get back in. Devices approved before stay approved.
  - An approval belongs to one browser at one web address. A new phone, another browser, cleared browser data, private browsing or a new domain name needs the code again.
  - The test site is behind Vercel's own sign-in. To let a client in, make a Vercel shareable link with no expiry on the branch address and save its key as `PREVIEW_SHARE` (Preview, that branch only). The dashboard then adds it to the link.
- Without `DATABASE_URL` the dashboard is closed on Vercel. On our own computer it is a practice version, as before.
- Still to do, once orders are stored: the webhook, 15-minute holds on unpaid orders, and the private link Jackie uses to connect her own Square (`api/square-connect.js` in Studio1801/grandma-veras).
- Dashboard: how many days ahead people order (7, or 2 for buns and chewies) can't be changed there for now. `LEADS=1` in `api/_owner.html` brings it back. Amounts can't go below what is already paid for.
- Motion: `assets/motion.js` and `assets/motion.css` are shared by the website, order page and dashboard (presses, sliding tabs, pop-ups, dragging, numbers). The notes at the top of the file say what each part does. Everything stops for people whose device asks for less motion.
- The guided tour: `/owner?tour`, about 5 minutes. It opens by itself the first time Jackie signs in with the login she chose, and any time from "Take the tour" at the bottom of the dashboard. It is a practice copy: made-up orders, kept in memory only, nothing reaches the database. Its steps are the list `S` in `BKQ_GUIDE` in `api/_owner.html`. When a part of the dashboard changes, change its step too.

## The preview in the Website tab

It is the real page in a frame (`/?edit`) and has to look exactly like it. Sizes that follow the screen's height use `--vh` in `assets/site.css`, because the computer frame is taller than a real screen. The Google reviews (`assets/reviews.js`) are loaded by the server too, so the database, the dashboard and the website all have the same list.

## Photos and videos she adds

They go to `POST /api/media` and are kept in the database (`bkq_media`), so every customer sees them. Vercel and browsers keep a copy for a year, since a file never changes. Limits: 4.2 MB a file, 200 MB in all, so they can't crowd out orders. The daily job (`api/square-renew.js`) removes the ones nothing has used for two weeks. Videos are made small in her browser first (`tools/shrink.mjs`, built into `assets/shrink.js`): tall, no sound, 30 seconds at most. Vercel Blob wasn't used because the account had reached its free limit on Dec 28, 2026.
