// The popup that opens when you click the extension icon.
// It only reads and writes settings; background.ts reacts to the change.

import { getSettings, saveSettings, normalizeDomain, type Settings } from "./storage.js";

// Small helper: find an element and fail loudly if the HTML doesn't have it.
function $<T extends HTMLElement>(selector: string): T {
  const el = document.querySelector<T>(selector);
  if (!el) throw new Error(`Missing element: ${selector}`);
  return el;
}

const toggle = $<HTMLInputElement>("#toggle");
const status = $<HTMLSpanElement>("#status");
const form = $<HTMLFormElement>("#add-form");
const input = $<HTMLInputElement>("#site-input");
const error = $<HTMLParagraphElement>("#error");
const list = $<HTMLUListElement>("#site-list");

function render({ enabled, sites }: Settings): void {
  toggle.checked = enabled;
  status.textContent = enabled ? "Đang chặn" : "Đã tắt";
  status.className = enabled ? "on" : "off";

  list.replaceChildren(
    ...sites.map((site) => {
      const li = document.createElement("li");
      li.textContent = site; // textContent, not innerHTML: never inject user input as HTML

      const remove = document.createElement("button");
      remove.textContent = "✕";
      remove.title = `Bỏ chặn ${site}`;
      remove.addEventListener("click", async () => {
        await saveSettings({ sites: sites.filter((s) => s !== site) });
        render(await getSettings());
      });

      li.append(remove);
      return li;
    }),
  );
}

toggle.addEventListener("change", async () => {
  await saveSettings({ enabled: toggle.checked });
  render(await getSettings());
});

form.addEventListener("submit", async (event) => {
  event.preventDefault(); // stop the form from reloading the popup
  const domain = normalizeDomain(input.value);
  if (!domain) {
    error.textContent = "Tên miền không hợp lệ, ví dụ: youtube.com";
    return;
  }
  error.textContent = "";
  const { sites } = await getSettings();
  if (!sites.includes(domain)) await saveSettings({ sites: [...sites, domain] });
  input.value = "";
  render(await getSettings());
});

render(await getSettings()); // top-level await works because this is an ES module
