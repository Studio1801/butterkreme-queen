# Dashboard privacy and approved devices, December 28, 2026

Tested by Claude for Studio 1801, on a private copy with a throwaway database, a pretend Square and made-up customers. Browser: Chrome, computer and phone sizes. Tools: Playwright, axe-core (not WAVE), npm audit.

**Passed**
- Without an approved device, every private route answers "not found", even with the right password. `/owner` is the same page as any wrong address.
- Without a database on Vercel, the dashboard is closed and no order is shown.
- Public pages and routes hold no customer names or phone numbers.
- An invite works once, runs out after 7 days, and five people using one at the same time let one in.
- After signing out, a login running out, a reset and a removed device, the browser holds no customer details.
- Changes not sent yet survive a reset, and nothing is lost from the database, also with two tabs open.
- Nine wrong passwords or backup keys in a row are stopped.
- The email sender needs the login and stops at 30 emails in 15 minutes.
- axe-core found 0 WCAG A and AA problems on the not found, join, sign in, devices and invite screens. Approving a device and signing in work by keyboard. No sideways scrolling at 640 pixels wide.
- npm audit: 0 known problems in the packages used.

**Found and fixed while testing**
- After a login ran out, signing in again could have emptied the database, because the cleared browser copy looked like deleted work. The same could happen with two tabs open before this change.

**Not tested yet**
- VoiceOver, WAVE, Safari and a real iPhone.
- The preview or live site with a real approved device, until `DEVICE_KEY` is set in Vercel.
