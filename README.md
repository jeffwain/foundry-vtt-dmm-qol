# The Dice Monster's Miscellany - Foundry D&D 5e Quality of Life Improvements

This module contains my (hightouch 👋) quality of life improvements for Foundry v14 and 5e v6.x to streamline the UI and functionality for DMs and players. They're mostly here to make complicated functionality across Foundry and the 5e system easier to use for more tables.

I recommend using this with the following modules:

- **[Larkinabout's Custom D&D 5e](https://github.com/larkinabout/foundry-vtt-custom-dnd5e)**. This lets you customize world settings without needing to maintain a world script. However, turn *off* token HUD scaling in Custom D&D 5e as it will conflict with this module.
- **[theripper93's Dig Down](https://github.com/theripper93/fuzzy-foundry)**. I use indexing from Dig Down for quick token image searching, but you only really need it if you have more than a thousand saved token/portrait images on-hand.
- **[Nik's Token Motion](https://github.com/nschoenwald/niks-token-motion)**. This module adds token motion effects to your tokens. I started this module specifically as a replacement for TokenEase, but Nik's has done it better than I did.
- **[7H3LaughingMan's Wayfinder](https://github.com/7H3LaughingMan/wayfinder)**. Because Foundry desperately needs pathfinding for gridded maps, and players trying to move around walls is painful to watch. This isn't as good as some of the old pathfinding modules, but works well for now. Overrides some Token Motion animations like pickup.

&nbsp;

## Installation

In Foundry's **Add-on Modules** screen, click **Install Module** and paste this manifest URL:

```
https://github.com/jeffwain/foundry-vtt-dmm-qol/releases/latest/download/module.json
```

&nbsp;

## Features

### Token HUD

I find that the Token HUD in Foundry is one of the most neglected pieces of the UI. It doesn't scale with your zoom level and often gets in the way or isn't smart enough to stay in view. My take on it tries to improve that behavior.

This is a replacement for [Illandril's Token HUD Scale](https://github.com/illandril/FoundryVTT-token-hud-scale) in v14. Don't run both, and make sure Custom D&D 5e's Token HUD Improvements setting is off.

Works with [Bar Brawl](https://gitlab.com/woodentavern/foundryvtt-bar-brawl): the HP tab and HP focus use whichever Bar Brawl bar tracks HP, not just bar1.

| Setting | Effect |
|---|---|
| **HUD Button Scale** | Size of the HUD buttons relative to Foundry's default. |
| **Zoom Response** | Keep some scaling while zooming. 100% = Maintain a consistent size, 0% = Foundry's default that doesn't scale with zoom. Default is 70%. |
| **Smallest Size When Zoomed Out** | Smallest size the HUD can shrink to when zoomed out, as a % of its full size. Default is 85%. |
| **1×1 HUD** | Uses a 1x1 token size as the baseline for the HUD instead of the full token size. Mostly makes it easier to use with large tokens. |
| **GM Hover HP Shortcut** | When the GM hovers a token, a small HP tab shows at its bottom right corner. Clicking it opens the full HUD. |
| **Apply HUD Changes to All Selected Tokens** | With several tokens selected, a status or movement action picked in the HUD applies to all of them. A number on the status and movement buttons shows how many will change. Exhaustion goes up or down one level on each; concentration stays on the token you clicked. |

The status menu gets a **Clear** button (to the right of Bugbear's Status Sorter's filter box, if you use it) that removes every status except stacked ones (exhaustion, Drakkenheim's contamination) and concentration. It clears every selected token when Apply HUD Changes to All Selected Tokens is on. If Monk's Little Details' Clear All or the Status Sorter's Clear Effects is on, that button does this instead. Ctrl (Cmd) click a stacked status to take a level off. A help icon at the left of that row lists the click shortcuts when you hover it.

I recommend the following settings in Custom D&D 5e:
- Configure Interface
  - Radial Status Effects → Radial Status Effects on
  - Tokens → Apply Elevation to Selected on
  - Tokens → Toggle Status Effects on Selected off (this module's Apply HUD Changes to All Selected Tokens replaces it)
  - Token Border → Enable, Circle, Thickness 4, do not scale with token.
  - Token Distance → On, Player
  - Token HUD → Token HUD Improvements off (improved in this module)

### Image Folders

Set default folders that the UI will use for browsing, uploading, and searching across Foundry. 
- Set player default folders vs. GM default folders so that players always upload to the right spot
- Integrates with Tidy sheet headers

### Token Image Search

Adds a GM token HUD button that lets you quickly search for and apply token images from on the canvas. If you've ever dropped a token on a map and wanted to quickly change the image without having to mess with prototype updates this one's for you.

I appreciated Token Variant Art's quick application UI for token images, but I didn't use any of the rest of the module. This feature is inspired by TVA and also uses Fuse behind the scenes for fuzzy search, but is limited to token image updates.

- Quick search for token images, honoring wildcarded images
- Choose between token or portraits, pulling from the Images Folders specified above
- Optionally apply dynamic ring art

### Better Custom Fonts

Set up a Data folder for fonts, then apply them to Tidy sheet headers, token nameplates on the canvas, the pause caption, and the X-Card option. You can then either apply them to the custom UI tweaks here or sync two-way with core's font settings!

### Customize Sidebar Tabs

Self-explanatory, but turn off the sidebar tabs you don't use (like decks). **Configure Scene Controls** does the same for the top-level buttons in the left-hand scene controls.

### Placeables Tab Clicks

Clicking an entry in the Placeables sidebar tab centers the canvas on it without changing the zoom. Middle-clicking an entry opens its sheet. Each can be turned off in **Configure Sidebar Tweaks**.

### Canvas Keyboard Shortcuts

In **Configure Canvas Shortcuts**, turn on **Enable Canvas Keyboard Shortcuts** (off by default, per user) to switch scene controls and clear targets with single keys. Each shortcut has its own switch there, next to the key it's bound to now. The tool keys only work while no token is selected, so they still move a selected token as usual. X and Alt+X work either way.

| Key | Press once | Press twice |
|---|---|---|
| **V** | Select tool of whichever controls are open | Token controls with Select |
| **P** | Drawing tools with Draw Freehand | Drawing palette with the Information drawing role |
| **A** | Same as P, only while core's **Left-Click to Release Objects** is on | Same as P |
| **W** | Wall tools with Draw Walls | — |
| **X** | Clear your targets | Also release your selected tokens |
| **Alt+X** | GM only: clear every player's targets | — |

While they're in use, W and A open their tools instead of panning the canvas. Rebind any of them in **Configure Controls**. If SmartTarget or Monk's Little Details is active, the window also lists its own clear-targets shortcut, and warns if it's on the same key as one of these.

### Module Settings Pane

A sidebar addition for module developers and GMs that lets you quickly access module settings or enable/disable modules with fewer steps, bypassing the Settings sidebar pane.

### Group Rolls

Adds *Roll NPCs* and *Roll All* buttons and a row context menu (reset, retroactive advantage/disadvantage, remove) to the D&D 5e system's group roll request cards. I use this with Tidy's group sheet to speed things up. Turn it on or off in **Configure Sidebar Tweaks**.

### Token Settings

- Adds a **Prototype** button to a placed token's settings header. It closes that window and opens the actor's prototype token settings in the same spot. Shows only if you own the actor and can configure tokens.
- Ticking **Randomize Wildcard Images** in prototype token settings changes the image path to its folder plus `*`, so every image in that folder is used.

### Chat Card Triggers

Resolves lookups, inline rolls and links in the **Trigger** line of dnd5e chat cards, so a monster's "When the [[lookup @name lowercase]]{monster} takes fire damage" reads "When the flesh golem takes fire damage", same as the description above it. Turn it on or off with *Enrich Roll Card Notes Fields* in **Configure Sidebar Tweaks**.

### Stop Placing Measured Templates

Leaves *Place Measured Template* unchecked by default in dnd5e's activity usage dialog for low-automation games like mine. It confuses players and 90% of the time they don't need it. Turn it on or off in **Configure 5e System**.

### Hide Alignment

Hides the alignment field on actor sheets, for games that don't use it: the NPC header and character biography on dnd5e sheets, and the header and biography tab on Tidy sheets. Values stay on the actor, so turning it off brings them back. Off by default; turn it on in **Configure 5e System**.

### X-Card

Adds a stylized version of John Stavropolous's X-Card safety tools. Look for the X icon at the bottom of the left-hand scene controls. And it cycles through your custom fonts.

### CSS Tweaks

Small CSS tweaks that clean up the interface, like chat spacing and sidebar padding, and smooth image rendering for Chromium.

&nbsp;

## Disclaimers

Most of the functionality of this module was built with AI assistance. However, it's all been vetted and tested thoroughly by me, even if it's not how I'd personally write it by hand.

&nbsp;

## Credits

- **Token HUD scaling**: based on [Token HUD Scale](https://github.com/illandril/FoundryVTT-token-hud-scale) by Joe Spandrusyszyn (Illandril), MIT.
- **Fuzzy search**: [Fuse.js](https://www.fusejs.io/) by Kiro Risk, Apache-2.0. Licence in `scripts/token-images/vendor/fuse.LICENSE`.
- **X-Card**: safety tool created by John Stavropoulos, inspired by the Foundry XCard module by Richard Bellingham.
- **Token Search**: Inspired by [Token Variant Art](https://github.com/Aedif/TokenVariants) by Aedif.
