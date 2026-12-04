# Approx AI — promotional video kit

**Approx AI by Approx Technology: The Future of Work, In-House.**
Website: **https://approx-ai.vercel.app**

## Deliverables

| # | Deliverable | File | Format |
|---|---|---|---|
| 1 | Main promotional video (master) | `approx-ai-promo-16x9-4k.mp4` | 3840×2160, 30 fps, H.264 + AAC, 45 s |
| 2 | Vertical 9:16 (Reels / Shorts / TikTok) | `approx-ai-promo-9x16-1080p.mp4` | 1080×1920, 30 fps, 45 s |
| 3 | Horizontal 16:9 (YouTube / website) | `approx-ai-promo-16x9-1080p.mp4` | 1920×1080, 30 fps, 45 s |
| 4 | 15-second cut, vertical | `approx-ai-15s-9x16-1080p.mp4` | 1080×1920, 30 fps, 15 s |
| 4 | 15-second cut, horizontal | `approx-ai-15s-16x9-1080p.mp4` | 1920×1080, 30 fps, 15 s |
| 5 | YouTube thumbnail | `approx-ai-thumbnail-1920x1080.png` (+ `-3840x2160.png`) | PNG |
| 5 | Vertical poster / Reel cover | `approx-ai-poster-1080x1920.png` | PNG |
| 6 | Copy-ready captions with the clickable URL | `SOCIAL_CAPTIONS.md` | YouTube, Facebook, Instagram, TikTok, LinkedIn, X |
| — | Landing-page embed with a clickable button | `landing-embed.html` | HTML |

Audio is loudness-normalized to about −14 LUFS (the YouTube / Instagram / TikTok target), with true peak at or below −1.5 dBTP.

## Storyline (main cut)

| Time | Scene | On-screen text | Product footage |
|---|---|---|---|
| 0:00 | Opening | "Meet Approx AI" · by Approx Technology | Approx AI logo |
| 0:06 | Chat | "Your AI Workspace. Everything in One Place." | Chat home, navigation, the "Add to session" tools menu |
| 0:13 | Approx Code | "Build. Code. Create." | Code projects (FABBOX / COEPROX), a project scaffolded from the Node.js REST API template, the editor showing the generated `src/server.js` |
| 0:21 | Approx Doc + Research | "Think Smarter. Work Faster." | Approx Doc library and folders, a document, Approx Research |
| 0:29 | Platform | "One Platform. Endless Possibilities." | Artifacts, Approx Work, Education, Agents, the tools menu, connector discovery |
| 0:37 | End card | "The Future of Work, In-House." + https://approx-ai.vercel.app | Logo, wordmark, URL |

The 15-second cut follows the same story, shortened.

## Where the product footage comes from (please read)

- **Real app, real code.** Every product screen is a real screenshot of the Approx AI web app from the current `umer630/Approx-Ai` repository: the same `web/` front end and `backend/` API that `vercel.json` deploys. It was run locally with the repository's own end-to-end test setup (`backend/test/fake-supabase.js`, as in `web/test/docs-e2e.cjs`) and captured with Chromium at 2× / 3× pixel density. Nothing was redrawn or mocked up.
- **Not captured from the live URL.** This build environment's network policy blocked `approx-ai.vercel.app`. The screens were therefore not captured from the live deployment, and whether they match it exactly was not checked. If production has diverged from the repository HEAD, re-run `source/capture-screens.mjs` against the live build, or re-capture by hand, before publishing.
- **No AI responses are shown.** The local build runs the development model simulator, so no chat answers, model outputs or model-picker states appear in the video. The model picker was left out because locally it labels models "Simulator" / "Unavailable", which would not represent production.
- **Demo content was entered by hand.** The demo account "Ayesha Khan" and its content were typed in through the app's own API, the same way a user would create them: the "Product Launch Plan" and "Meeting Notes" docs, a "Q1 Budget" sheet, a "Launch Checklist" artifact, and a `landing-page` code project scaffolded from the built-in Node.js REST API template. None of it is AI-generated or presented as AI output.
- **One display change.** On one Code screen the editor was scrolled into view so the full scaffolded `src/server.js` is visible. No content was changed.
- **Connectors.** The video shows the connector-discovery screen and the tools menu. It does not name or claim any specific third-party integration, because the local build reports those as "not configured on this server".
- **Branding.** No Claude or Anthropic branding appears. The one Approx Code page that mentions Claude (`#/w/code`, its "Setup" section) was left out of the video.
- **No claims added.** There are no testimonials, statistics or performance claims.

## Music and sound

The soundtrack (pad chords, bass, drums, arpeggio, transition whooshes and logo impacts) is original. `source/music.py` synthesizes it from scratch with NumPy, so it uses no samples or third-party music and has no licensing restrictions. It is timed to each cut's scene changes.

## Fonts

Sora (headlines) and Inter (UI text), both under the SIL Open Font License; installed from npm (`@fontsource/sora`, `@fontsource-variable/inter`).

## Rebuilding

`source/` holds everything needed:

```bash
# 1. capture screens from the Approx AI repo (path set at the top of the script)
node capture-screens.mjs ./shots
# 2. serve the composition and render
python3 -m http.server 8765 --bind 127.0.0.1 &
node render.mjs h main silent-h-main.mp4            # add --scale 2 for 4K
node render.mjs v main silent-v-main.mp4
node render.mjs h short silent-h-short.mp4
node render.mjs h poster thumbnail.png
# 3. soundtrack (scene starts are printed by render.mjs) and mux
python3 music.py 45 0,6,13.5,21,29,37 music-main.wav
python3 music.py 15 0,2.4,5,7.4,9.8,11.4 music-short.wav
ffmpeg -i silent-h-main.mp4 -i music-main.wav -map 0:v -map 1:a -c:v copy \
  -af loudnorm=I=-14:TP=-1.5:LRA=11 -c:a aac -b:a 192k -shortest -movflags +faststart out.mp4
```

`ad.html?fmt=h|v&cut=main|short|poster` can also be opened in a browser to preview the composition.
