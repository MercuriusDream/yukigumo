# yukigumo

The site for Project Yukigumo (雪雲), served at [yukigumo.mercuriusdream.com](https://yukigumo.mercuriusdream.com).

React, plain CSS and Bun. Bun is the package manager, the dev server and the bundler. There are no other dependencies.

```sh
bun install
bun run dev      # dev server with reload
bun run build    # writes dist/
bun run preview  # builds, then serves dist/ the way GitHub Pages will
```

## Where things are

| Path | What it holds |
| --- | --- |
| `src/content.js` | Everything the page says. The page and `llms.txt` are both written from it. |
| `src/App.jsx` | The page. |
| `src/styles.css` | All styles and colour tokens, for light, dark and both contrast settings. |
| `src/snow.js` | The falling snow. Background only; it holds still under reduced motion. |
| `src/veil.js` | The handover to and from mercuriusdream.com, and the fetching of the home page ahead of the press. |
| `src/pixel-text.js` | 雪雲 and ゆきぐも as dot-matrix paths. Generated. |
| `src/assets/` | The pixel scene, dusk and night, and the icons. Generated. |
| `scripts/scene.js` | Draws the scene and the link-preview card. `bun run scene` regenerates them. |
| `scripts/glyphs.js` | Reads the dots out of DotGothic16. Needs the font file as its argument. |
| `build.js` | Bundles with Bun, writes the page's markup into the HTML so it reads without scripts, and writes `llms.txt`. |

The scene is drawn in code, one PNG pixel per cell. The page scales cells to whole screen pixels, so the title, the picture and the snow share one grid.

The rows, chips and footer are the ones on [mercuriusdream.com](https://mercuriusdream.com). The two sites are different origins, so the browser cannot carry one page into the other. Both rest on the home page's plane instead: each fades to it before leaving for the other, and starts on it when it arrives from the other.

## Deploy

A push to `main` runs `.github/workflows/deploy.yml`, which builds and publishes to GitHub Pages.

The custom domain is set once in the repository's Pages settings. Pages ignores the `CNAME` file when it deploys from a workflow; the file records the domain. DNS needs one record: `yukigumo` as a CNAME to `mercuriusdream.github.io`.

## Credits

- [Zalando Sans](https://github.com/zalando/sans), SIL Open Font License 1.1. The licence is in `src/fonts/`.
- Dot-matrix glyph shapes from [DotGothic16](https://github.com/fontworks-fonts/DotGothic16) by Fontworks Inc., SIL Open Font License 1.1.

## Todo

- Maybe rename to Project Teruteru, since the work is OSS vulnerabilities found with accessible models.
