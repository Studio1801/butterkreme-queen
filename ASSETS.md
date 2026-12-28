# Pictures

**The bakery's own photos** (Jackie's email, December 27, 2026), some cut out from their pink background: the four 6-inch cakes (`hero-*`, `mini-*`, `cakes-photo*`), `half-pound`, `top-cookie`, `top-bun`, `cinnamon`, `top-chewie`, `chewies`, `plat-chewie`, `og.jpg`. The carrot cake photo shows walnuts.

**Still AI-generated stand-ins**: `preorder` (the big photo in Pre-order now, made December 28), `slice` (made December 28 to look like the slices in her video), `biscuit`, `top-biscuit`, `plat-redvelvet`, `top-brownie`, `top-cheesecake`, `top-focaccia`, `top-pudding`, `top-sticky`. Swap these when she sends photos. `top-pound` isn't used anymore.

The notes below are from the first version, when every picture was a stand-in.

# Photos to swap in at launch

Every food photo is an AI-generated stand-in (GPT Image 2, Vercel AI Gateway), and the footer says so. Keep that line until Jackie's own photos are in. Use the same file names.

| File in `assets/img/` | What it needs |
|---|---|
| `mini-redvelvet`, `mini-carrot`, `mini-vanilla`, `mini-chocolate` (.webp) | 6-inch celebration cakes from straight above, cut out, square |
| `plat-*` (.webp) | Each platter from straight above, cut out, square |
| `top-*` (.webp) | Each treat from straight above, cut out, square |
| `hero-redvelvet`, `hero-carrot`, `hero-vanilla`, `hero-chocolate` (.webp) | The same cakes, larger (about 900px), for the top of the homepage |
| `slice`, `cinnamon`, `chewies`, `biscuit` (.webp) | The four "What we bake" photos, cut out |
| `cakes-photo` (.webp, plus `-720`) | A red velvet and a carrot cake on a stand |
| `half-pound` (.webp) | Half of the pound cake picture, for the half lemon pound cake |
| `og.jpg` | 1200 by 630 picture shown when the link is shared |

Google reviews live in `assets/reviews.js`: real ones only, word for word. The rating and count in the heading are in `index.html` (read Dec 27, 2026).

Type: Fraunces and Figtree, self-hosted in `assets/fonts` (SIL Open Font License).

Videos in `assets/video/` are the bakery's own Instagram clips, supplied by Kevin on Dec 27, 2026. Sound is removed on purpose: music on Instagram is usually not licensed for use on a website. Each needs a 540 by 960 `.mp4` and a `.webp` cover with the same name.
