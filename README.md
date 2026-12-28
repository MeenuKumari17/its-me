# Meenu Kumari · Creative Developer

A Next.js App Router portfolio with GSAP motion, a filterable project gallery, and seven playable mini games. The site uses local artwork, screenshots, and fonts. No account, API keys, database, or external font service are required.

## Local development

Use Node.js 24 and npm. From the project directory, run

```sh
npm ci
npm run dev
```

Open the local URL printed by Next.js. To serve the production version, run

```sh
npm run lint
npm run check
npm run build
npm run start
```

## Add a project

1. Save a screenshot in `public/work/`. The existing shots are 1360 × 820 pixels.
2. Open `src/profile.ts` and add an object to `projects`. Its position sets the order in the gallery. Each entry needs a unique name, a `tags` array, a one-sentence description, an HTTPS URL, a local image path such as `/work/my-project.png`, and a background color.
3. Choose one or more tags from `Websites`, `Games`, and `AI`. For example, `tags: ["Websites", "AI"]` shows the Studio Vitamin-D chatbot under both filters and adds an AI badge. It appears once under All.
4. Check the card and its link locally. If using a production server, rebuild and restart it to show the changes.

The same file holds the contact email, opening title, and short introduction. The longer introduction lives in `src/app/sections.tsx`. Edit `src/app/hero.tsx` to change the ticker.

## Switch roles

Click the title, the purple mascot, or the yellow Shift key to see the next role. Each change updates the headline, description, and mascot together. Four lights on the key show the current position. The sequence starts with Creative Developer, then cycles through Game Developer, Frontend Developer, and Bug Hunter.

Press and release Shift by itself while the heading is visible to switch roles. You can also focus either button and use Enter or Space. The interaction respects reduced motion and the Sound setting.

Edit the four titles and descriptions in `roles` in `src/profile.ts`. Each title wraps after its first word. The mascot poses in `public/roles.png` follow the same order in a two-by-two grid, starting at the top left. The keyboard illustration is in `src/app/shift-key.tsx`, the animation and keyboard controls are in `src/app/use-shift.ts`, and the styling is in `src/app/shift.css`.

## About me

The player pass uses an illustrated avatar in `public/player.png`. Click or tap the pass to reveal the tools used for this portfolio. It also flips with Enter or Space. Drag it sideways and release it to swing the lanyard. The animation honors reduced motion preferences. Edit the bio in `src/app/sections.tsx`, the player pass in `src/app/player-pass.tsx`, and their styling in `src/app/about.css`.

## Contact

The footer at `/#contact` reads the email address from `src/profile.ts`. Press **Back to top** to send the pixel mascot up the page. The link also works with JavaScript disabled, and reduced motion skips the jump and the smooth scroll. Edit `src/app/footer.tsx`, `src/app/footer.css`, and `src/app/pixel-friend.tsx` to change the interaction or artwork.

## Mini games

Choose **Games** in the menu or **Play a game** in the hero. The homepage at `/#games` features the first four games. **View more** opens the full collection at `/mini-games`. On either page, choose a cartridge to play or use **Surprise me** for a random pick from the visible lineup that avoids the last game.

- **Byte Dash** is an endless runner. Tap the scene or use Space or Up Arrow to jump over bugs and collect coins.
- **Pixel Pairs** is a memory game. Flip two cards per turn and find six fruit pairs in as few moves as possible. Use the arrow keys to move and Space or Enter to flip.
- **Star Scoop** is a catching game. Drag the ship or use Left and Right or A and D. Catch stars and avoid three meteor hits.
- **Bug Blitz** is a 20-second reflex game. Tap a ladybug or press the corresponding number from 1 through 9. Empty holes cost one point.
- **Tic-Tac-Toe** lets you face the computer or play with a friend on one screen. Take turns placing X and O. A row, column or diagonal wins.
- **Snakes & Ladders** uses a 36-square board. Play solo against the computer or pass the device between two players. Roll to reach or pass 36. Ladders carry you up, and the snakes bite and slide your pawn to their tails. Reduced motion replaces the animated turns with short status messages.
- **Brick Burst** challenges you to clear 40 bricks with three lives. Drag the paddle or use Left and Right or A and D. Hit the ball near the end of the paddle to aim at a sharper angle.

Press P to pause or resume the action games and Escape to close any game. When browser storage is available, Pixel Pairs saves the fewest moves and the action games save their highest scores. Each board game starts fresh when opened. Web Audio effects are off by default.

### Change the lineup

Reorder the entries in `games` in `src/app/games.ts`. The first four appear on the homepage. The full list appears at `/mini-games` in the same order.

To add a new game, add its title, genre, case color and description to `games` in that file. Save the 3∶2 cover as `public/<game-id>.png`, add its component in `src/app/arcade/`, and register it in `players` in `src/app/game.tsx`. The component receives a sound function. Give the first control `data-initial` and the instructions `id="game-help"`. Shared scoring, pause logic, and round controls live in `src/app/arcade/shared.tsx`.
