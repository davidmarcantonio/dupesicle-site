# dupesicle-site

## Artwork and colours

The pop, the favicons, the share card and the colours come from the Dupesicle asset kit, which
lives in the app repository at `Design/AssetKit/` (private). This site keeps copies:

- `assets/brand/`: `pop-split.svg`, `pop-split-flat.svg` (beside the name in the header), `pop-keeper.svg` and `pop-dupe.svg` (the two halves of the home page's pop), `pop-joined.svg`, `favicon.svg`, `icon-512.png`, `tokens.css`, `components.css`
- `mini/assets/`: `tokens.css`, `components.css`, `mini-light.svg` (the MiniDupesicle icon, `app-icon/flat/` in the kit), and `icon-512.png` and `apple-touch-icon.png` (the kit's `mini-light-1024.png` made smaller)
- `favicon.ico`, `assets/favicon.png`, `assets/apple-touch-icon.png`, `assets/share-card.png`

Rules:

- Do not redraw the pop or edit these copies here. Change the kit, rebuild it, and copy the files over.
- Both halves of the pop are orange. The left half is solid, the right half is faded to 55%.
- The pop sits on white or cream, not on orange.
- Orange words and small icons use `--orange-deep` (`#a64c00`, which passes 4.5 to 1 on white, cream and peach). The pop's orange is for fills with ink words on top.
- Every page links `tokens.css` and `components.css` before `site.css`. Colours in `site.css` are the kit's `--ds-` tokens; buttons are `.ds-button` and Keep and Trash are `.ds-tag`, always a word with an icon.
- Something that cannot be pressed does not look like a button (`.status`).

## MiniDupesicle page

`mini/` is the page for the iPhone app, served at dupesicle.app/mini/. It may move to its own
repository and domain, so it stands alone: it loads nothing from outside `mini/`, and links to the
main site use the full address. The main site's pages do not mention iPhone and do not link to
`mini/` unless David asks for that.
