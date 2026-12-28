# Accessibility test, December 28, 2026

- **Site version:** branch `preorders`, the commit that adds this file. Tested on a local copy with a pretend Square and a test database.
- **Tested again** after joining it with the approved devices work from the same day. The results below are from that joined version.
- **Aim:** WCAG 2.1, Level AA
- **Tested by:** Claude, with automatic tools and scripts, in Chromium. No person with a disability and no real screen reader has tested it yet.
- **Tools:** axe-core (WCAG 2.0, 2.1 and 2.2 A and AA, plus best practices), our own contrast check, and scripts that use only the keyboard. These are not WAVE results.

## Before

Kevin ran WAVE on the live home page: 0 errors, 7 contrast errors, 26 alerts, AIM score 8.1 out of 10.

## Pages tested, at 1440 and 390 pixels wide

- Website: home, order page (empty, with an order, with form errors), accessibility, privacy, terms, approve a device, page not found
- Dashboard: sign in with an error, choose a login, change login, reset login, Orders, Menu Items, Scheduling and Availability, Menu, Catering, Pop-up, Website, one order, change an order, one day

## Results after the fixes

| Check | Result |
|---|---|
| axe-core on every page above | Passed, 0 problems |
| Contrast of text against its background color | Passed, 0 problems |
| Order from start to Square with only the keyboard | Passed |
| Tab and Shift+Tab on 8 pages at both sizes: focus is visible, named and not covered | Passed |
| Pop-up and phone menu: Tab stays inside pop-ups, Escape closes, focus goes back | Passed |
| Website at 400% zoom and with wide letter spacing, dashboard at 200% | Passed |
| Order form empty and with a wrong phone number | Passed |
| Videos: visible pause button, no sound, don't start by themselves with reduced motion | Passed |

## Fixed

- Contrast: "Menu" heading, small labels at the top of the home page, small lines on the panels, chosen menu filter, search hint, dashboard calendar and small text
- Borders of boxes you type in are now easy to see
- Opening hours are a real table with row headings
- Links and pickup days are read out the way they look
- Always-visible pause button on every playing video. The small green "open" dots no longer blink forever
- On phones, the order bar no longer covers what you are on
- Tab can't leave an open pop-up or the sign-in screen
- Dashboard headings are in order
- New accessibility page, linked at the bottom of every page

## Known problems

- Some videos have words written on them that a screen reader can't read. It is on the accessibility page.
- WAVE will still show some alerts, such as several links to the same page. Alerts are things to look at, not errors.

## Not tested yet

- WAVE after the fixes
- VoiceOver or any other real screen reader
- Square's payment page and the Google map with a keyboard
- Text over photos, by eye
- Website pop-ups with axe
