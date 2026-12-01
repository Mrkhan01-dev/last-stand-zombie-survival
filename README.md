# LAST STAND — Zombie Survival

A responsive top-down zombie survival browser game built with HTML, CSS and vanilla JavaScript. No build tools, packages, backend or API keys are required.

## Play locally
1. Download or clone this repository.
2. Open `index.html` in a modern browser.
3. Click **Deploy**.

## Controls
- **Desktop:** WASD / Arrow keys to move, mouse to aim and fire, Space or R to reload, Escape to pause.
- **Mobile:** left virtual joystick to move, FIRE to shoot, ↻ to reload.
- Click the music button to toggle sound.

## Gameplay
- Survive endless waves of infected.
- Normal infected take two hits; armored infected take three.
- Earn points for every infected eliminated.
- Pick up green first-aid supplies and gold ammo supplies.
- Health, ammo and your best score are displayed in the HUD. Best score is saved in browser local storage.

## Deploy to GitHub Pages
1. Create a public repository named `last-stand-zombie-survival`.
2. Upload `index.html`, `style.css`, `game.js`, `favicon.svg` and `README.md` to the repository root.
3. Open repository **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Choose branch **main** and folder **/(root)**, then click **Save**.
6. Wait for GitHub Pages to publish. Your URL will look like:
   `https://YOUR-USERNAME.github.io/last-stand-zombie-survival/`

If your repository is named `YOUR-USERNAME.github.io`, the URL will instead be:
`https://YOUR-USERNAME.github.io/`

## Project files
- `index.html` — game structure and accessible UI.
- `style.css` — responsive layout and visual design.
- `game.js` — game loop, player movement, enemies, combat, waves, pickups and sound.
- `favicon.svg` — browser tab icon.

## Notes
This is a client-side game. GitHub Pages can host it directly because all gameplay runs in the browser. Google Fonts are optional; the game falls back to system fonts if they cannot load. load.
