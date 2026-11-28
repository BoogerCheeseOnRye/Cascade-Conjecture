# Polish, Collection and Money

A plan for turning the duel into a collection game that pays for itself, in the order that keeps
each step testable. Everything claimed about the economy below is either measured from this repo or
sourced; the sources are at the bottom.

---

## 0. Shipped in this pass

| Change | Where | Notes |
| --- | --- | --- |
| Fullscreen toggle | `src/components/FullscreenButton.tsx`, `src/lib/fullscreen.ts` | Fixed corner control, state synced to `fullscreenchange`. Best-effort `screen.orientation.lock('landscape')` on touch devices, which browsers only permit while fullscreen. Hidden where the API does not exist (iOS Safari). |
| Landscape in play | `src/App.tsx`, `.rotate-hint` | Portrait phone **mid-duel** gets a full-screen "turn your phone" panel with a dismiss button. Deliberately not a hard lock: a lock strands anyone who cannot rotate, and the game is still playable upright. |
| Holographic finish with LOD tiers | `src/components/CardShine.tsx`, `styles.css` | Three stacked CSS layers (diffraction foil, grating, pointer parallax + slow prismatic spin). Tier is `min(rarity budget, size cap)`: Common 0, Uncommon 1, Rare 2, Mythic 3; and `sm` 0, `md` 1, `lg` 2, `xl` 3. A hand of seven cards pays for at most one layer each. All layers are gradients — no canvas, no per-frame JS. |
| Rarity reads on the frame | `.card.rarity-*` | Border and shadow weight now differ by rarity, so a Mythic is identifiable in a hand of seven before you read the name. |
| Codex detail at `xl` | `src/components/Codex.tsx` | The one place a card is shown large enough to earn the top tier. |

**Perf check:** the foil is `mix-blend-mode: color-dodge` at 0.16 opacity with a 12px blur. It was
first tuned at 0.26 and made the math graph hard to read — the art is the product, so the foil must
never win. Verified visually on a Mythic (`Heat Death Harbinger`) at 1.9× and reduced until
`ds/dτ` and the curve stayed legible.

---

## 1. Why it looks like everything else (diagnosis)

The shell is the default 2025–26 dark UI: near-black glass, one violet accent, 12px radii, a blurred
nebula behind everything, a grid of rounded buttons, sans-serif labels in small caps. None of that
is *wrong*, but none of it comes from this game. The game is about **proofs on paper** and the shell
is about **dashboards**.

Five moves, in order of how much they change the first impression:

1. **Switch the metaphor from glass to paper.** Cards become printed plates: warm off-white stock,
   hairline rules, a letterpress-like name, a red stamp for the set. Keep the dark surface only for
   the duel table itself. One screen of light among dark screens is the single biggest "this is not
   a template" move available, and it costs CSS, not art.
2. **Give the type a reason to exist.** Card names in an engraved/didone serif; numbers in tabular
   mono at a consistent optical weight; set sigils promoted from `${sigil}` glyphs into a real icon
   system with a fixed stroke width. Right now three typefaces fight for the same emphasis.
3. **Fold the menu into a figure.** The home screen is six stacked cards. Make it an annotated
   plate — the five Fields drawn as a diagram with the modes branching off it, each branch a link.
   Same six actions, one screen that could not belong to another game.
4. **One signature motion.** Everything eases 0.18s today. Pick a single move — a decay/dissolve
   wipe, since the game is about entropy — and use it for screen changes, card reveals and pack
   openings, so the app has one recognisable gesture instead of six generic ones.
5. **Stop using the nebula as the only background.** Per-set backdrops derived from that set's
   math note (a lattice for Causal Sets, a horizon for Black Hole Information) generated from the
   same PRNG that draws the card art, so a set page *looks like* the set.

---

## 2. Card art: the next LOD pass

The art is already the most distinctive thing here; the work is making it scale to 728 cards and
still feel collectible.

- **Three art resolutions, not one.** Today every size renders the full SVG. Build the path list
  for each viz once, then drop path groups by size budget (`xl` all, `lg` major strokes only,
  `md` silhouette + 2 strokes, `sm` silhouette). This is the real LOD win: fewer nodes per card in
  a 728-card grid, and hand cards that read at a glance.
- **Finishes as families, not one rainbow.** `Foiled` (metallic ramp), `Refractor` (grating at a
  fixed angle per card), `Prismatic` (the animated tier). Assign by rarity today; later these become
  the cosmetic thing players buy, which is the safest monetisation in section 5.
- **Serialised variants.** One card per set exists as `1/728` with a unique finish seed. Costs
  nothing to implement (seed is already deterministic), and gives collectors a reason to open the
  set page twice.
- **Set crests.** 29 sets currently share a diamond `◇` fallback. A generated crest per set (from
  its own PRNG) finishes the identity work already paid for.

---

## 3. Collection and packs

### Shipped: the loop itself

`src/lib/collection.ts` + `src/components/Packs.tsx`. Chalk, 100 a pack, 25 a win, duplicates
converted at 5 / 10 / 30 / 150. Pack: one Rare-or-better slot, one Uncommon-or-better, three any;
rare and Mythic slots prefer cards you are missing; pity forces a Mythic on the 30th dry pack. Odds
are printed in the UI rather than hidden.

Measured over **12,000 packs (60,000 slots)**: 35.9% Common, 32.3% Uncommon, 28.6% Rare, **3.10%
Mythic** per slot, **14.6% of packs carry a Mythic**, longest dry streak **29** against a pity of 30,
guaranteed slots held in 3,000/3,000 packs, and set packs never leaked a card from outside their set
(2,000 slots checked). 23 groups qualify as sellable sets and all of them now have a Mythic.

Known gap: the screen reads the collection once on mount, so Chalk earned mid-session only shows
after a reload of the menu. Cosmetic, and it disappears the moment collection state moves into the
app shell (which is where it belongs before accounts).

### The census decides the odds

Measured from `CARDS`: **728 cards — 308 Common (42.3%), 272 Uncommon (37.4%), 133 Rare (18.3%),
15 Mythic (2.1%)**.

The first pass at this count was wrong in a way worth recording: grouping by `cascade` gives 29
labels, but only **22 of them are full 30-card sets**. The rest are legacy labels carried by a
handful of early cards (Eternal Inflation has exactly one card; Multiverse Pruning three). **13 of
the 22 real sets had no Mythic**, so a pack drawn from them could never produce one. That is now
fixed — each got its signature card promoted (Stop Squark, Eternal Inflation Bubble, Ekpyrotic
Collision, Eater, Gravitino Shell, Thick Wall, Scale-Invariant Node, Concatenated Code, Lattice
Continuum, Curvature Two-Form, Dependent Type, Superluminal Jet, Classical State) — giving **28
Mythics and every full set a chase card**. Rarity is cosmetic in this engine (it only drives the
finish and the big-play effect), so no balance work was needed or done.

| Pack (5 cards) | Slots | Guarantee |
| --- | --- | --- |
| Standard pack | 3 any, 1 Uncommon-or-better, 1 Rare-or-better | one Rare minimum |
| Set pack | same, drawn only from one set | same, restricted |
| First-edition pack | Standard, plus a 1-in-20 Prismatic upgrade | — |

Duplicate protection: a card at Mythic is never replaced by a duplicate until the set is complete;
Rare duplicates convert to Chalk at 25%. Pity: a Mythic is guaranteed within 30 Standard packs
(hard number, disclosed in the UI).

Currency: **Chalk** — earned per win, per daily conjecture, per first-win-of-day. Deliberately *not*
named Proof, which is already a board mechanic; reusing it would be an avoidable confusion in a game
whose whole value is precision.

Local-first: collection persists in `localStorage` now (a new `lib/collection.ts`), migrates to D1 in
section 4. Packs, odds and the reveal animation can all ship before accounts exist, which is the
right order — the loop has to be fun before it is worth an account.

---

## 4. Online play and leaderboard — yes, and Freebuff Sites is the right host

GitHub Pages is static, so it can never hold a ladder or a match. Freebuff Sites runs a Worker with
**D1** (SQL), **R2** (objects), **realtime rooms** and **Sign in with Freebuff**, which covers all
three needs. The plan:

1. **Accounts + collection sync.** Sign in, `POST /api/collection` with the owned card ids, D1 as the
   source of truth. Private by default, `no-store`, scoped by `user.sub`.
2. **Leaderboard that cannot be cheated cheaply.** This engine is deterministic and seed-driven,
   which is a gift: the client submits `{seed, deckIds, actionLog}` and the *server replays it*. A
   result only counts if the replay agrees. That gives an ELO ladder with no realtime infra at all —
   the cheapest honest design available here.
3. **Live PvP last.** Realtime rooms plus a server-authoritative state machine, turn timers and
   reconnect. Most expensive and least valuable before there is a ladder population; do it once
   step 2 has players.

Constraints to design against: 25 environment variables across both environments, no arbitrary SQL
writes (schema lives in controlled server code), and one published site slot per site.

---

## 5. Money: what actually pays here

### What the market pays

| Thing | Number | Source |
| --- | --- | --- |
| Rewarded video eCPM, US/Tier-1 | **$15–28** | PixelGameCraft 2026, Playio 2026, Appodeal Q4-24 |
| Rewarded video eCPM, EU | $8–15 | same |
| Rewarded video eCPM, tier-3 (IN/BR) | $1–3 | same |
| Interstitial eCPM | $3–12 US | same |
| Banner eCPM | $0.20–1.50 | same |
| Ad ARPDAU, casual, median | **$0.032** | GameAnalytics Benchmarks Hub, Nov 2026 |
| Ad ARPDAU, 95th percentile | $0.321 | same |
| Ad-only HTML5 game revenue | **$50–1,500/month** | PixelGameCraft 2026, developer reports |
| Portal revenue share | 60% ads / 70% IAP (CrazyGames), ~33% (GameDistribution) | same |

### The arithmetic for this game

- **Ads at 1,000 DAU:** 3 rewarded views each = 3,000 impressions × ~$15 eCPM = **≈$45/month**. At
  10,000 DAU, **≈$450/month**. Ads alone do not fund anything at this scale; they are a rounding
  error until the audience is five figures.
- **Packs at 1,000 DAU:** 1.5% monthly payer rate × $4.99 = **≈$75/month**, which at typical CCG
  conversions beats ads at the same audience and grows with content updates instead of traffic.
- **The honest conclusion:** the game's economics are content-limited, not price-limited. The first
  lever is distribution (portals, itch.io, a real landing page), the second is a collection loop worth
  paying into, and only the third is price.

### Recommended route, in order

1. **Sell deterministic packs and finishes, not random paid packs.** "Buy the Causal Sets pack" or
   "buy the Prismatic finish for this card" is a purchase a player can evaluate, and it sidesteps
   loot-box regulation entirely (see risks). Randomness stays in the *earned* packs.
2. **Rewarded ads only, opt-in, and only where the game already pauses** — reroll a daily, double a
   win's Chalk, one extra pack per day. Never an interstitial mid-duel: this is a slow, thinking
   game and an interruption costs more than it earns.
3. **A one-time "ad-free + 5 packs" bundle** at $4.99. It is the highest-converting single SKU in
   almost every ad-supported game, and it removes the thing players hate rather than selling power.
4. **Collector's pass later**, once there is a ladder to attach it to.

### The risks, named

- **Loot boxes.** Selling randomised packs for money is regulated: Belgium and the Netherlands treat
  paid random rewards as gambling, the EU is drafting consumer rules, and Apple/Google require
  published odds. Deterministic paid packs (route 1) avoid this completely. If random packs are ever
  sold, publish exact odds in the UI and gate by age.
- **Tax and merchant of record.** Selling digital goods worldwide means VAT/GST registration in many
  jurisdictions. A merchant of record takes that over; list prices as of late 2026, on a $10 sale:

  | Route | Is MoR | Fee on $10 | You keep |
  | --- | --- | --- | --- |
  | Plain Stripe | no — you are the seller | 2.9% + 30¢ | $9.41 |
  | Stripe Managed Payments | yes | 2.9% + 30¢ + 3.5% | $9.06 |
  | Paddle | yes | 5% + 50¢ | $9.00 |
  | Lemon Squeezy | yes | 5% + 50¢ | $9.00 |

  **Recommendation: Paddle.** It is the only one of these that publishes custom pricing for
  low-value products (relevant if a pack sells for $1.99, where 5% + 50¢ is 30% of the sale), and
  Lemon Squeezy — the usual alternative — **stops processing on 31 March 2027**, so building against
  it now means migrating later. Plain Stripe is the cheapest per sale until the first tax
  registration, at which point the 3% saved is not worth the filing.

  This is a business step, not a code step, and it cannot be done from this workspace.
- **Ads need consent and an age story.** Ad networks require a CMP for EU traffic, and none of the
  mainstream ones will serve ads alongside content aimed at under-13s. A card game with no chat is
  well placed here — keep it that way.
- **App stores, if it ever ships as an app.** Digital goods must use in-app purchase (15–30% cut);
  external purchase links are restricted on iOS. Web-first is the better economics, so treat an app
  wrapper as a distribution decision, not a default.

---

## 6. Sequence

| Pass | Work | Why now | Effort |
| --- | --- | --- | --- |
| A (done) | Fullscreen, landscape hint, holo LOD, rarity frames | Visible progress, no dependencies | 1 |
| B (done) | 13 missing Mythics; pack + Chalk economy in `localStorage`; pack reveal | The collection loop must be fun before it is worth an account | 2–3 |
| C | Paper-and-plate identity pass (sections 1.1–1.3) | Changes how the whole thing is perceived; do it before more screens exist | 3 |
| D | Art LOD resolutions, set crests, serialised variants | Cheaper after C fixes the palette | 2 |
| E | Accounts + D1 collection sync (Sites) | Needed by every later step | 3 |
| F | Replay-verified ladder + leaderboard | The cheapest honest competitive feature | 3 |
| G | Deterministic paid packs + ad-free bundle; MoR account | Only once there are players to sell to | external |
| H | Realtime PvP rooms | Last; needs a ladder population first | 5 |

---

## 7. Open decisions for you

1. **Paper-and-plate identity (pass C)** — it is the biggest visual change and it will look nothing
   like the current app. Say go and I will build one screen as a comparison first.
2. **Paid randomness** — I recommend deterministic paid packs to stay clear of loot-box law. If you
   want randomised paid packs, odds must be published and age-gated.
3. **Currency name** — Chalk is my pick because Proof is taken by the board.
4. **Where the money lands** — a merchant-of-record account is a business action outside this
   workspace; everything up to the checkout button can be built here.

---

## Sources

- PixelGameCraft, *HTML5 Game eCPM Benchmarks: What's Normal in 2026* — https://pixelgamecraft.com/blog/html5-game-ecpm-benchmark
- PixelGameCraft, *How Much Money Do HTML5 Games Actually Make?* — https://pixelgamecraft.com/blog/html5-game-income
- Playio, *2026 Mobile Game eCPM Benchmarks by Format, Region and OS* — https://blog.playio.co/mobile-game-ecpm-benchmarks-2026
- GameAnalytics, *Ad ARPDAU is rising* (Nov 2026) — https://www.gameanalytics.com/blog/ad-arpdau-is-rising-2026
- AppFollow, *Mobile Game Ads: 7 Ad Formats, eCPM Ranges* — https://appfollow.io/blog/mobile-game-ads-formats-monetization
- Mistplay, *Mobile ads eCPM* — https://business.mistplay.com/resources/mobile-ads-ecpm
- remwm, *Merchant of record explained* (fees as published Nov 2026) — https://remwm.com/payments/merchant-of-record
- Startupik, *Paddle vs Stripe Managed Payments vs Lemon Squeezy* (notes Lemon Squeezy stops processing 31 Mar 2027) — https://startupik.com/merchant-of-record-for-saas-startups/
- Paddle, *How Paddle handles VAT on your behalf* — https://www.paddle.com/help/sell/tax/how-paddle-handles-vat-on-your-behalf
