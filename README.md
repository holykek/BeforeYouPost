# BeforeYouPost

A browser extension that adds **behavioral friction** when you’re about to post angry or regrettable messages online. It warns you on Facebook, Messenger, and Reddit so you can pause and choose whether to edit, cancel, or post anyway.

## How it works

- When you click **Post**, **Send**, **Comment**, or **Reply** on a supported site, the extension checks the text you wrote.
- If it looks angry or like something you might regret (strong language, all caps, regret phrases, etc.), a small modal appears: **“Before you post”**.
- You can:
  - **Edit message** – go back to the input and change it
  - **Don’t post** – cancel and nothing is sent
  - **Post anyway** – send it as usual

Detection is done **locally** in the browser (keyword and pattern rules, no external API). No text is sent to any server.

## Supported sites (initial test)

- **Facebook** – posts and comments
- **Messenger** – chat messages
- **Reddit** – comments and posts

## Install (Chrome / Edge)

1. Clone or download this folder.
2. Open the browser:
   - **Chrome:** `chrome://extensions` → turn on **Developer mode** → **Load unpacked** → select the `BeforeYouPost` folder.
   - **Edge:** `edge://extensions` → **Developer mode** → **Load unpacked** → select the `BeforeYouPost` folder.
3. Go to Facebook, Messenger, or Reddit and try posting something that includes strong or emotional language (e.g. “I hate this” or “I’m so done”) to see the warning.

## Optional: add icons

To show a custom icon in the toolbar:

1. Create an `icons` folder inside the project.
2. Add PNGs: `icon16.png` (16×16), `icon48.png` (48×48), `icon128.png` (128×128).
3. In `manifest.json`, add:

```json
"icons": {
  "16": "icons/icon16.png",
  "48": "icons/icon48.png",
  "128": "icons/icon128.png"
}
```

If you skip this, the browser will use its default extension icon.

## Project layout

- `manifest.json` – Extension manifest (Manifest V3).
- `content.js` – Runs on Facebook, Messenger, Reddit; intercepts post/send and shows the warning when needed.
- `lib/detector.js` – Local “anger/regret” detection (keywords + simple rules).
- `lib/modal.js` – Builds and shows the “Before you post” modal.
- `styles/modal.css` – Modal styling.

## Customization

- **Sensitivity:** In `lib/detector.js`, adjust `MIN_LENGTH`, `MAX_CAPS_RATIO`, `EXCLAMATION_THRESHOLD`, or the word/phrase lists to make warnings more or less frequent.
- **Sites:** In `manifest.json` and `content.js`, add more `matches` and host checks to support other sites (e.g. Twitter/X, LinkedIn).

## License

Use and modify as you like. No warranty.
