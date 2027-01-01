# FrostHanzo Games

The home page for my games: https://frosthanzo.github.io/

Created by Matthew Dornick. © 2026 Matthew Dornick. All rights reserved.
This repository is public so the site can be hosted; that does not grant a license to copy or reuse the work.

## Adding a game
Copy one `<section class="game">` block in `index.html`, change the words, colors and links, and put its pictures in `img/`. Set `data-repo` to the game's repository so its version and size show by themselves. Add a panel to the `trio` list at the top if it should be on the front.

## Keeping it current
- After any major update to a game, such as new graphics, retake its pictures in `img/` (and the "now" picture of its then-and-now slider, and `share.jpg` if its front panel changed).
- When work starts on a new game, add it to the "Coming soon" list in `index.html`. Move it to its own section once it can be played.

## Stats
`stats/` adds up the installer downloads of every game from GitHub. Add new games to the `GAMES` list in it.

## Slack Tide
The game lives in this repository, in `slack-tide/`, and its Windows installers are this repository's Releases. The other games have repositories of their own.

## Dreamland Dash
The browser copy of the platformer lives in `dreamland-dash/` (a single `index.html`). Its source, Windows app and Releases are in the separate `dreamland-dash` repository; keep the two `index.html` files the same.
