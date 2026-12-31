# Deploy

`npm run build` writes a static site to `dist/`. Any web server or static host works, in any folder: all paths are relative.

## With the presentation site

`npm run build:site` writes `dist-site/`: the presentation page at `/` and the app at `/app/`. Publish that folder instead of `dist/`. Replace the relative `og:image` with a full URL once the domain is known, because social networks need it. In the rules below, put `/app/` in front of the app's paths.

## Rules for the server

| Path | Cache |
| --- | --- |
| `/assets/*` | One year, immutable: names carry a hash |
| `/`, `index.html`, `sw.js`, `manifest.webmanifest`, `icon.svg` | `no-cache` |

- Serve over **HTTPS**. Offline use and "keep the screen on" need it.
- Turn on gzip or brotli for JSON, JS and CSS. The places file drops from 554 KB to about 104 KB.
- Keep a preview site out of search engines with the header `X-Robots-Tag: noindex` and a password.

Example for nginx:

```nginx
location /assets/ { add_header Cache-Control "public, max-age=31536000, immutable"; }
location / { add_header Cache-Control "no-cache"; try_files $uri $uri/ =404; }
```

## Releases

Put each build in its own folder and point a `current` link at the live one. Going back is changing the link.
