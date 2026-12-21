# Password Generator

A small web app that makes random passwords. It runs fully in the browser and works offline once loaded. You can install it as an app.

**Use it here: https://mimilo84.github.io/password-gen/**

## Features

- Length from 4 to 256 characters. The default is 20. The slider covers 4 to 64. Type in the box for longer passwords.
- Pick any mix of lowercase, uppercase, digits and symbols.
- Every chosen character type appears at least once.
- Copy button.
- Works offline. A service worker caches all files.
- When installed in Chrome or Edge, the app window shrinks to fit the card.

## How passwords are made

- Random numbers come from `crypto.getRandomValues`, the browser's secure random source.
- Rejection sampling keeps every character equally likely. A plain `%` on random numbers would favor some characters.
- One character is taken from each chosen set. The rest come from all chosen sets together. The result is shuffled with a Fisher-Yates shuffle.
- Nothing is sent over the network or stored.

## Run locally

Service workers need `http://localhost` or HTTPS. Opening `index.html` as a file will not work for offline use or install.

```sh
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Install as an app

- **Chrome / Edge (desktop):** click the install icon in the address bar.
- **Android (Chrome):** menu, then "Add to Home screen".
- **iPhone / iPad (Safari):** Share, then "Add to Home Screen".

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Page layout and styles. |
| `script.js` | Password logic and UI events. |
| `sw.js` | Service worker. Caches files for offline use. |
| `manifest.json` | App name, colors and icons for install. |
| `icons/` | App icons. |
| `tools/make-icons.py` | Draws the icons. |

## Release a change

Change the cache name in `sw.js` on every release, for example `password-gen-v2` to `password-gen-v3`. Installed copies keep the old files until this name changes.

Installed copies pick up the new version on the second launch after deploy.

## Rebuild the icons

Needs Pillow (`pip install pillow`).

```sh
python3 tools/make-icons.py
```

## License

MIT. See [LICENSE](LICENSE).
