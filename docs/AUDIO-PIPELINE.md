# How the recorded audio is made (free, no key)

Every mp3 under `/words/` (word and short-phrase clips) and `/audio/` (passage clips) is
synthesised, not recorded by a person. The voice is the one Ahmed picked on 3 Dec 2026 ("Ava").
The pipeline is free and needs no account, no key and no card.

## Engine

- Package: `edge-tts` (pip). It talks to Microsoft's public Edge speech endpoint.
- No credentials of any kind. There is no client, key or voice config in this repo because none is
  needed; the settings live in this document.
- Voice: `en-US-AvaMultilingualNeural`
- Rate: `-8%`

Synthesise a clip:

```python
import asyncio, edge_tts
async def main():
    c = edge_tts.Communicate('good afternoon', 'en-US-AvaMultilingualNeural', rate='-8%')
    a = bytearray()
    async for ch in c.stream():
        if ch['type'] == 'audio':
            a += ch['data']
    open('/tmp/raw.mp3', 'wb').write(a)
asyncio.run(main())
```

Long passages: split the text into parts of about 130 characters at sentence boundaries,
synthesise the parts in parallel, then concatenate them with
`ffmpeg -f concat -safe 0 -i list.txt -c copy out.mp3`.

## Encode

```sh
ffmpeg -y -i /tmp/raw.mp3 \
  -af "silenceremove=start_periods=1:start_silence=0.08:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_silence=0.06:start_threshold=-45dB,areverse,volume=-2.5dB" \
  -ar 24000 -ac 1 -c:a libmp3lame -b:a 32k words/<slug>.mp3
```

- Format of every existing clip: 24,000 Hz, mono, 32 kbps, encoder tag `Lavf58.76.100`.
- Leading silence is trimmed to a short lead. The gate the earlier onset passes used, and what to
  keep: a lead between 50 ms and 100 ms, first sample at zero, no gap over 100 ms that has speech
  after it.
- Loudness target: mean about -21 dB, peak about -4 to -6 dB (`ffmpeg -af volumedetect`).
  The raw take comes out hotter, so the `volume=-2.5dB` above is what lands it on the target.
  Check against a reference: `words/apple.mp3` measures mean -20.8 dB, `words/this-is-a-book.mp3`
  -21.0 dB.

## Where the scripts are

The scripts that generated the first 98 clips are not in this repo. They sit on the machine that
ran them, in `/downloads/audio-ava/`: `gen.py` and `gen2.py` (single clips), `genlong2.py` (long
passages, parallel parts, concat), `extract.py` (pull the text lists out of the built bundle).
They carry machine-local paths, so they are deliberately not committed; this document is enough to
re-derive them.

## Adding a clip

1. Synthesise and encode as above into `words/<slug>.mp3`, slug matching the text in lower case
   with hyphens (`good afternoon` -> `good-afternoon`).
2. Add the slug to `words-list.json`. That list is what the service worker uses to prefetch
   `/words/<slug>.mp3`; a clip missing from it still plays but is not prefetched for offline.
   (`audio-list.json` is a different set: hashed file names under `/audio/`, for passages.)
3. Bump the release in `sw.js` and `index.html`, rebuild `offline-manifest.json`, commit.

## Caveat

These clips are matched by measurement, not by ear: same engine, same voice, same rate, same
encode, same loudness, and the lead-silence gate above. Nobody has listened to a new clip next to
the old ones. If the voice matters for a release, play it beside `words/apple.mp3` first.

## File budget on the host (read before generating a batch)

Cloudflare Pages caps a deployment at **20,000 files** on the free plan
(<https://developers.cloudflare.com/pages/platform/limits/>; paid plans were raised to 100,000 in
January 2026, we are on the free plan). GitHub Pages has no hard file cap but we publish the same
tree to both, so the Pages cap is the one that governs.

Measured on 2026-12-23, after the A1 batch of 421 clips landed:

| item | count |
|---|---|
| files tracked in the repo | 15,964 |
| word clips in `words/` | 13,368 |
| headroom under the cap | 4,036 |

What that means: the full bank of 9,348 word clips cannot ship as files. It would land around
25,000 files, roughly 5,000 over the cap, and the deploy would start failing before the end of the
batch, quietly, because Pages serves the last good deployment.

Decision taken with Ahmed on 2026-12-23: **A1 and A2 get sound, everything above stays text-only.**
A2 needs roughly 1,600 files, which leaves about 2,400 spare for the rest of the site. Do not
generate audio for a level above A2 without first re-counting this table and getting a fresh yes.
