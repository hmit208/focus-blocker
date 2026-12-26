# 🎯 Focus Blocker

A tiny Chrome extension that blocks distracting websites (Facebook by default) and shows a motivational banner instead, so you get back to work.

![Banner shown instead of a blocked site](docs/blocked.png)

<img src="docs/popup.png" alt="Popup with on/off switch and blocked sites list" width="312" align="right" />

**Features**

- Blocks `facebook.com` and `fb.com` out of the box, including subdomains (`m.facebook.com`, `web.facebook.com`…)
- One-click on/off switch, with an **ON** badge on the icon while blocking
- Add or remove any site from the popup. Paste a full URL and it's trimmed to the domain
- A random motivational quote on every blocked visit, plus a counter of how many times you resisted today
- No tracking, no network calls. Blocking is done by Chrome's built-in [`declarativeNetRequest`](https://developer.chrome.com/docs/extensions/reference/api/declarativeNetRequest) rules, so the extension never sees your browsing

> The UI and quotes are in Vietnamese. PRs for other languages are welcome.

<br clear="right" />

## Install

The extension isn't on the Chrome Web Store, so you load it manually. It takes a minute.

### Option A: download the release (no coding needed)

1. Download `focus-blocker.zip` from the [latest release](https://github.com/hmit208/focus-blocker/releases/latest) and unzip it.
2. Open `chrome://extensions` and turn on **Developer mode** (top right).
3. Click **Load unpacked** and select the unzipped folder.
4. Open the puzzle-piece 🧩 menu in the toolbar and pin **Focus Blocker**.

> Keep the folder where it is: Chrome loads the extension from it, so moving or deleting it breaks the extension.

### Option B: build from source

Requires [Node.js](https://nodejs.org) 20+ and [pnpm](https://pnpm.io).

```bash
git clone https://github.com/hmit208/focus-blocker.git
cd focus-blocker
pnpm install
pnpm build
```

Then load the **`extension/`** folder with **Load unpacked** as in steps 2–4 above.

To update later: `git pull && pnpm build`, then click ↻ on the extension card in `chrome://extensions`.

Works in any Chromium browser: Chrome, Edge, Brave, Arc. It does **not** block Safari, Firefox or desktop apps.

## Development

```bash
pnpm watch   # recompile TypeScript on every change
pnpm zip     # build and package extension/ into focus-blocker.zip
```

After changing code, click ↻ on the extension card in `chrome://extensions`, then reopen the popup or page.

```
src/                 TypeScript sources
  storage.ts         settings shared by popup & worker, domain normalising
  background.ts      service worker: turns settings into blocking rules
  popup.ts           on/off switch, add/remove sites
  blocked.ts         banner page: random quote, daily counter
extension/           the folder Chrome loads
  manifest.json      Manifest V3
  popup.html, blocked.html
  js/                compiled output (git-ignored)
```

**How blocking works:** the popup saves settings to `chrome.storage.sync`. The service worker listens for changes and replaces its dynamic rules with one per site: `urlFilter: "||<site>^"` on `main_frame` requests, redirecting to `/blocked.html`. Chrome then applies the rules itself.

**Why `<all_urls>`?** Redirect rules need host permission for the sites they match, and you can add any site, so Chrome warns that the extension can "read and change data on all websites". It doesn't read page content. It only registers redirect rules.

## Hướng dẫn nhanh (Tiếng Việt)

Extension chặn Facebook và các trang gây xao nhãng, thay bằng banner cổ vũ học tập, làm việc.

1. Tải `focus-blocker.zip` ở mục [Releases](https://github.com/hmit208/focus-blocker/releases/latest), rồi giải nén.
2. Mở `chrome://extensions`, bật **Developer mode**.
3. Bấm **Load unpacked**, chọn thư mục vừa giải nén.
4. Bấm icon để bật/tắt hoặc thêm trang cần chặn (ví dụ `youtube.com`).

Đừng xoá hay di chuyển thư mục sau khi cài, vì Chrome chạy extension trực tiếp từ đó.

## License

[MIT](LICENSE)
