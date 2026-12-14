# ButterKreme Queen: files to swap in at launch

The demo uses stand-ins because the client's own files were not available yet.

| Replace | With |
|---|---|
| `logo.png` | ButterKreme Queen's real logo (square PNG, at least 512px) |
| AI-generated treat photos in `assets/img/` (`slice`, `cinnamon`, `chewies`, `biscuit`.webp) | Jackie's own cut-out photos (transparent .webp, same file names) |
| AI-generated hero cakes in `assets/img/` (`cake-custom`, `cake-birthday`, `cake-celebration`.webp) | Overhead photos of three of Jackie's own cakes on their boards (transparent .webp, same file names) |

The current photos were generated with GPT Image 2 (Vercel AI Gateway), modelled on Jackie's posts: red velvet with cream cheese frosting, iced cinnamon rolls, Charleston chewies, square bacon jalapeño cheddar biscuits, and buttercream cakes with peonies, gold leaf and gold scalloped boards. The site labels them as AI-generated; keep that label until her real photos are in.
| AI-generated editorial photos `custom-cake-photo` and `catering-photo` (.webp, plus `-800` versions) | Jackie's own photos of a custom cake (portrait) and a catering spread (landscape), same file names |
| Sample reviews on the home page | Real Google or Facebook reviews, with permission |
| Menu (`MENU` in `assets/site.js`) | Check against her current menu and add prices if she wants them online |

Pages: `/` website, `/order` cake order form, `/owner` Jackie's dashboard (Website tab controls sold out, today's message, doughnut day and closed days), `/terms`, `/privacy`.

## Design notes (December 2026 redesign)

- Type: Bodoni Moda (display) and Figtree (text), self-hosted in `assets/fonts` under the SIL Open Font License. Caveat is used only for the words on the cake in the order sketch.
- Colour: her wall pink `#e8b6b9`, sugar `#fcf7f5`, ganache `#3a1d24`, raspberry `#a3304b` for live states, gold `#b38a45`.
- Signature: the hero cake sits on a turntable. Drag it, use the arrow keys, or scroll to turn it. Pick between the three cakes below it.
- The date check under Custom cakes links to `/order?item=custom&day=YYYY-MM-DD`, which preselects the cake and pickup day.
