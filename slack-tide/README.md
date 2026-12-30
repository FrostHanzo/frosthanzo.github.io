# Slack Tide

A free 3D skateboarding game that runs in the browser and as a Windows app.

Play it: https://frosthanzo.github.io/slack-tide/

Created by Matthew Dornick. © 2026 Matthew Dornick. All rights reserved. See LICENSE.txt and THIRD_PARTY.txt.

## Updating
After changing any file, run `python3 build.py`, then commit and push. Browsers fetch only the files that changed.

## Windows app
Every push that changes this folder makes GitHub build `Slack-Tide-Setup.exe` (see `desktop/` and `.github/workflows/slack-tide-windows.yml`) and put it in this repository's Releases. Installed copies update themselves from there, so keep Releases here for Slack Tide only.
