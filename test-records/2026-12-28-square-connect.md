# Jackie's Square connection, December 28, 2026

Tested by Claude for Studio 1801, on a private copy with a throwaway database, a pretend Square (not the real one) and made-up people. Chrome, computer and phone sizes. Tools: Playwright, axe-core (not WAVE).

**Passed (57 checks)**
- Allow, Deny, an old or made-up link, another browser, and another Square account trying to take over.
- Her access is encrypted, never sent to the browser, and removed when disconnected.
- Test until switched on, real after. A page that still says "test" can't charge a real card, and the other way round.
- With 2,500 shop sales in her Square, the dashboard shows only website orders. Refunds show.
- Renewal after a week, a renewal that fails, access that ran out, and healing by itself.
- Paused, disconnected, a missing app setting or no answer: ordering is closed, never a test or practice order.
- A preview can't use her real Square.
- axe-core found 0 WCAG A and AA problems on the new screens.

**Not tested yet**
- The real Allow page, a real card, a real refund, and Vercel's daily check on the live site.
- VoiceOver, WAVE, Safari and a real iPhone.

**Tested again after joining it with the accessibility work (same day)**
- 97 of 97 login, device, database, order and Square connection checks passed, with a pretend Square. The order page, dashboard and website editor checks passed too.
- Accessibility wasn't fully rechecked after joining. The full check is done before handing the site over.
