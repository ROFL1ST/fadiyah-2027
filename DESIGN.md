# Design System: Blue Hour · 21.12 (Illustrated 2D Platformer & Physics Playground)

## Visual World
Inspired by **`rleonardi.com`** (charming illustrated side-scrolling levels with a running/jumping character) and **`bruno-simon.com`** (tactile knockable physics props and standing world signposts), built inside Fadiyah's favorite **blue day-to-night spectrum** (Cerulean Morning -> Cobalt Afternoon -> Indigo Dusk -> Starry Midnight) with Archival Porcelain `#F5F2EB` and Kiln Gold `#F0C26B` / `#7D4E00`.

**Design Read:** Playable 2D illustrated side-scrolling platformer & physics toy-world for Fadiyah Feby Fahira uniting Games, Film, and Reading, transitioning smoothly across a Blue Day-to-Night sky spectrum, dial **ENERGY 3 / RHYTHM 3 / MOTION 3**.

## Color Palette (WCAG AA Verified on UI Surfaces)
| Role | Token | Hex | Contrast |
|---|---|---|---|
| Night sky / dark panel | `midnight` | `#0B1A33` | `#F5F2EB` on `#0B1A33` = 15.53:1 |
| Elevated HUD / modal | `midnight-elevated` | `#122647` | `#F5F2EB` on `#122647` = 13.47:1 |
| Light paper / polaroid table | `porcelain` | `#F5F2EB` | `#0B1A33` on `#F5F2EB` = 15.53:1 |
| Secondary ink (light) | `ink-muted` | `#28446B` | `#28446B` on `#F5F2EB` = 8.82:1 |
| Secondary ink (dark) | `mist` | `#B8CEE8` | `#B8CEE8` on `#0B1A33` = 10.77:1 |
| Cobalt structural blue | `cobalt` | `#1A4684` | `#F5F2EB` on `#1A4684` = 8.34:1 |
| Accent (stars / blocks / gold) | `gold` | `#F0C26B` | `#F0C26B` on `#0B1A33` = 10.44:1 |
| Accent (light surface ink) | `gold-deep` | `#7D4E00` | `#7D4E00` on `#F5F2EB` = 6.34:1 |

## Architecture Highlights
- **`WorldCharacters.jsx`:** Original SVG mini-characters modeled after the real Drive photos (Boy with glasses/cream shirt/blue-gold scarf + animated stride legs; Fadiyah with black hijab/blue tweed jacket/gold lantern).
- **`WorldScenery.jsx`:** Multi-layer illustrated SVG environment across `5800px` (morning clouds, crescent moon & stars, hills & lit Jakarta skyline, glass cafe awning, bookshop & photo booth, Art-Deco cinema marquee, yellow-and-blue Jakarta bus, `21·12·2026` arch, streetlamps, cobblestone road, mileposts, 8 jumpable platforms, 10 knockable props).
- **`worldPhysics.js`:** Pure gravity/double-jump/one-way platform landing engine + knockable prop collision detection.
- **Full Library Integration:** GSAP `ScrollTrigger`, `Physics2DPlugin`, `MorphSVGPlugin`, `ScrambleTextPlugin`, `DrawSVGPlugin`, `MotionPathPlugin`, `Flip`, `Draggable`, `InertiaPlugin` + Anime.js `text.splitText()`, `createTimeline()`, `spring()`, `svg.createDrawable()`.

## Written Decision Reasons (R-31)
- **Blue Day-to-Night World:** Moves from bright morning blue to starry midnight to make the 1.5-year journey feel alive and joyful instead of a sterile dark void.
- **Platformer + Knockable Props:** Answers the user's explicit references (`rleonardi.com` & `bruno-simon.com`) with real jump physics, collectible stars, and tumbling `2 0 2 7` blocks.
- **Readable UI Chips:** Every HUD badge, speech bubble, and billboard sits on opaque `#0B1A33` / `#122647` / `#F5F2EB` surfaces so contrast never dips over bright cerulean sky pixels.
- **Responsive Mobile Handheld Console (`< 768px`):** On phones, the full `100dvh` viewport transforms into a molded Cobalt Blue Nintendo / Game Boy console (`BLUE BOY · 21.12`) with a chamfered `#0B1A33` LCD screen bezel on top (reserving unobstructed gameplay height) and a tactile control deck below featuring a 46x46px Cross D-Pad, diagonal B (Lompat) & A (Buka / Kembang Api) round domes, angled ARSIP/PETA/JEDA rubber pills, and speaker grille, while `768px+` tablets and desktops keep the full-bleed widescreen stage.
- **Startup Media Preloader (`LoadingScreen.jsx`):** Before the title screen opens, all 19 photos (in batches of 4, `HERO_PHOTO` first) and the pottery MP4 video (streamed with live byte progress into a Blob URL) download behind a compact Blue Hour mini-track where the Boy walks toward Fadiyah, complete with a skip button and an honest retry/continue error state.
- **Obstacles & Boss Battles (`combatPhysics.js`, `WorldEnemies.jsx`):** Six playful road obstacles, a Mini-Boss (**Tuan Ragu**, 4 HP) before Bioskop Malam, and a Big Boss (**Raja Waktu 1,5 Tahun**, 6 HP with Phase 2 gear volleys) before the 21.12 arch. Polished combat supports a 3-hit melee/star combo (`F`/`J` or mobile `A`), Shield Guard & Perfect Parry projectile reflection (`Shift`/`Q` or mobile `L · TANGKIS`), Invincible Dodge Dash (`C`/`K` or mobile `R · HINDAR`), boss `! AWAS` telegraphs, hitstop, and floating damage popups. Mobile 60fps performance uses memoized scenery, a single-SVG starfield, cached viewport/scroll bounds (zero layout thrashing in RAF), inline SVG contact shadows instead of CSS `drop-shadow`, and a Level-5-only countdown interval.
