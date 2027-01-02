# A missing file on this host answers 200, not 404

Recorded 2026-12-28. This is a rule, not a story. Read it before writing any check that asks
"does this file exist on the site".

## The evidence

`curl -sD- -o /tmp/k.bin https://faslna.pages.dev/words/kicked.mp3` (before that clip existed):

```
HTTP/2 200
content-type: text/html; charset=utf-8
x-content-type-options: nosniff
```

243,394 bytes came back, and the first bytes were `<!doctype html><html lang="ar" dir="rtl">` -
the app's own shell page, not an mp3. So the server answers a missing asset with the SPA
fallback and a 200 status.

## The rule

- **Never decide that a file exists from its HTTP status on this platform.** Check
  `content-type` (an mp3 is `audio/mpeg`), or decode the bytes, or compare the length against
  the shell page.
- Every asset sweep, every manifest build, every "is this clip present" check must use the
  content type or the decode result. A 200 proves the host answered; it does not prove the
  file is there.

## Where it already bit

The words screen's first audio implementation trusted the player to fail loudly. It did not:
the player accepted the HTML with a 200 and then failed to decode it, so a word with no
recording played nothing at all. The screen now falls back to the device voice on a decode
error, and lists the words that fall back.

## What is *not* affected

The offline manifest counts files by walking the deployment, not by probing URLs, so this rule
does not invalidate those counts. Any future check that probes a URL does fall under it.
