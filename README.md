# KT Applications and Entertainment website

The site is built from one list, `data/apps.json`. Change the list, save, and Cloudflare publishes it.

## App statuses
| Status | What happens |
|---|---|
| `lab` | Shown in The Lab, playable in the browser. Needs `play`. |
| `web` | Shown on the Games page, playable in the browser. Needs `play`. |
| `play` | Shown on the Games page with a Google Play button. Needs `store` and `policy`. Add `play` as well and it also appears in The Lab under "Try before you buy". |
| `retired` | Hidden. Its old address sends people to the Games page. Its text and policy are kept. |

Each app also has a `google` note (`paid`, `unpublished` or `deleted`). It is only a record. `unpublished` games can be reworked for The Lab.

## Common jobs
- **Retire an app:** change its status to `retired`.
- **Add a Lab game:** put the game in `static/play/<name>/index.html`, write `content/apps/<name>.html`, and add an entry with `"status": "lab"` and `"play": "/play/<name>/index.html"`.
- **Move a Lab game to Google Play:** change the status to `play`, then add `store` (the app's ID) and `policy`. Remove `play` unless the web version should stay on the page.
- **Add a privacy policy:** put it in `content/policies/` and add it to `data/policies.json`.
- **See which games are popular:** open Web Analytics in the Cloudflare dashboard and look at the paths. Each game's page is its own path.
- **Change the contact address:** edit `data/site.json`.
- **Find apps that have left Google Play:** run `npm run check-store`.

The build stops, and the live site stays as it was, if two apps share a store link, a link inside the site goes nowhere, or an old address stops working.

## Cloudflare settings
The site is a Cloudflare Worker named `kt-website`, and every push to `main` publishes it. `wrangler.jsonc` holds its settings: build command `npm run build`, output folder `dist`.
