# Approx AI — Nick 4.8 launch film

**"NICK 4.8 — COMING IN 4 WEEKS!"**: a 58-second launch announcement for Approx AI.
Website: **https://approx-ai.vercel.app**

## Deliverables

| Deliverable | File | Format |
|---|---|---|
| Launch film, horizontal (YouTube, website, Facebook, LinkedIn, X) | `nick-4.8-launch-16x9-1080p.mp4` | 1920×1080, 30 fps, H.264 + AAC 48 kHz, 58.5 s, Urdu subtitles burned in |
| Launch film, vertical (Reels, Shorts, TikTok, Stories) | `nick-4.8-launch-9x16-1080p.mp4` | 1080×1920, 30 fps, same audio and subtitles |
| Urdu subtitles (separate track) | `nick-4.8-launch.ur.srt` | SRT, UTF-8 |
| English captions (separate track, for accessibility) | `nick-4.8-launch.en.srt` | SRT, UTF-8 |
| YouTube thumbnail | `nick-4.8-thumbnail-1920x1080.png` | PNG |
| Offer thumbnail (16:9) | `nick-4.8-offer-1920x1080.png` | PNG |
| Reel / Shorts cover | `nick-4.8-poster-1080x1920.png` | PNG |
| Offer cover (9:16) | `nick-4.8-offer-1080x1920.png` | PNG |
| Copy-ready captions with the clickable URL (English + Urdu) | `SOCIAL_CAPTIONS.md` | YouTube, Facebook, Instagram, TikTok, LinkedIn, X |

Audio is loudness-normalized to about −14 LUFS integrated (the YouTube / Instagram / TikTok target) with true peak at or below −1.5 dBTP.

## Scenes

| Time | Scene | Voiceover | On-screen text |
|---|---|---|---|
| 0:00 | The future | "The future of artificial intelligence is getting closer. Something powerful is coming!" | APPROX AI PRESENTS |
| 0:08.6 | Nick 4.8 | "Introducing Nick 4.8 — the next step in Approx AI's journey. A smarter AI experience is coming in just four weeks!" | NICK 4.8 · COMING IN 4 WEEKS |
| 0:19.2 | Capabilities | "Discover an AI experience designed to help you think, create, learn and work. Explore the capabilities that make Approx AI different." | WHY APPROX AI? · THINK. CREATE. LEARN. WORK. + real app screens |
| 0:30.6 | Launch offer | "To celebrate the upcoming launch, we're offering something special!" | PAKISTAN USERS · 2 MONTHS FREE, then INTERNATIONAL USERS · 1 MONTH FREE |
| 0:42.8 | Register | "Register today. Start exploring Approx AI, experience the future of intelligent work, and share your valuable feedback with us." | REGISTER NOW · TRY APPROX AI · SHARE YOUR FEEDBACK + https://approx-ai.vercel.app |
| 0:53.2 | Finale | "Approx AI. The future of work, in-house." | Logo, APPROX AI — THE FUTURE OF WORK, IN-HOUSE., URL, NICK 4.8 · COMING IN 4 WEEKS |

## Please read before publishing

- **The offer and the date are yours to stand behind.** "Pakistan users 2 months free", "International users 1 month free" and "coming in 4 weeks" appear exactly as briefed. Nothing in the repository defines these offers, so publish the terms on the website (dates, eligibility, how location is decided) before the film goes out. The repository docs say Nick 4.8 is still in preparation, which fits "coming", but it means the film shows no Nick 4.8 output.
- **The voice is AI-generated.** It is a synthetic English voice (Kokoro-82M, Apache-2.0 licence, voice `af_heart`) generated locally. Several platforms (YouTube, Meta, TikTok) ask you to label realistic synthetic media; a synthetic narrator in an ad normally does not need the label, but check each platform's current rule. To use a human voice artist, record the same script and re-run `score.py` with the new files: the timings have room for a slightly slower read.
- **I could not listen to the mix.** The audio was checked by measurement: voice level against the music in every line (the voice sits 9.5–13.6 dB above the music bed), loudness, true peak and the absence of clipping. Pronunciation of "Approx" and "Nick 4.8" was checked from the voice model's phonemes ("Approx" as *uh-PROCKS*, "4.8" as "four point eight"). Please listen once on headphones before publishing.
- **The mascot is new.** The repository has no Approx AI mascot, so the film introduces an original one: a white-and-green robot built for this film, wearing the official Approx AI mark on its chest. Replace it if you already have a mascot elsewhere.
- **Official logos are used unchanged.** `logo-icon.png` (the Approx mark) and `approx-ai-mark-light.png` come from the repository and are shown at their original proportions; only glow and lighting are added around them.
- **The screens are real.** Scene 3 shows the real Approx AI screens from the earlier promo kit (chat, Approx Code, Approx Doc, Education, Approx Work, Research, Artifacts), captured from a local build of the repository, not from the live site. No AI answers, comparisons or performance claims are shown.
- **The map has no borders.** The world map is a dot matrix (each dot is a 1.25° grid point on land) with Pakistan's dots highlighted, so no contested borders are drawn. The other highlighted cities are illustrative of "international users" and imply no presence or user counts.
- **One line was added to the voiceover.** The narrator says the closing tagline, "Approx AI. The future of work, in-house.", over the finale.
- **The Urdu subtitles need a native read-through.** They were written for this film. Brand names (Approx AI, Nick 4.8) stay in Latin script.

## Music and sound

The score is original: dark pads and a riser in scene 1, then a 112 BPM electronic groove (kick, sub bass, hats, claps, arpeggio) that builds scene by scene, with whooshes, impacts and sparkles on the cuts and on the Pakistan and international reveals. `source/score.py` synthesizes it with NumPy, using no samples or third-party music. The music ducks under the voice.

## Fonts

Sora (titles) and Inter (labels), SIL Open Font License; Noto Nastaliq Urdu (subtitles), SIL Open Font License.

## Rebuilding

`source/` holds everything needed (three.js from npm, `kokoro-onnx` for the voice):

```bash
python3 vo.py                     # voice lines -> vo/s1..s6.wav (needs kokoro-v1.0.onnx + voices-v1.0.bin)
python3 timeline.py               # cue times, subtitles -> timeline.json, *.srt
node mapdots.mjs                  # world dot map -> map.json
python3 score.py                  # music + voice mix -> audio/mix.wav
python3 -m http.server 8766 --bind 127.0.0.1 &
node render.mjs h silent-h.mp4    # 16:9 (about 0.5 s per frame with software WebGL)
node render.mjs v silent-v.mp4    # 9:16
ffmpeg -i silent-h.mp4 -i audio/mix.wav -map 0:v -map 1:a -c:v copy \
  -af loudnorm=I=-14:TP=-1.5:LRA=11 -c:a aac -b:a 192k -ar 48000 -shortest -movflags +faststart out.mp4
```

`film.html?fmt=h|v` opens the film in a browser for preview (`&nosub=1` hides the subtitles).
