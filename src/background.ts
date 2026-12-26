// Service worker: turns the settings into blocking rules for Chrome.
//
// Why declarativeNetRequest? In Manifest V3, an extension doesn't intercept each request
// itself. It hands Chrome a list of rules ("redirect URLs matching X to Y") and Chrome
// applies them. That's faster and more private: the extension never sees your traffic.

import { getSettings } from "./storage.js"; // ESM in the browser: import the compiled .js

const DNR = chrome.declarativeNetRequest;

async function applyRules(): Promise<void> {
  const { enabled, sites } = await getSettings();

  const addRules: chrome.declarativeNetRequest.Rule[] = enabled
    ? sites.map((site, i) => ({
        id: i + 1, // rule ids must be integers >= 1
        priority: 1,
        action: {
          type: DNR.RuleActionType.REDIRECT,
          redirect: { extensionPath: "/blocked.html" }, // the motivational banner page
        },
        condition: {
          urlFilter: `||${site}^`, // "||" = the domain and all its subdomains (m.facebook.com…)
          resourceTypes: [DNR.ResourceType.MAIN_FRAME], // only whole-page loads, not images/scripts
        },
      }))
    : [];

  // Dynamic rules persist across restarts, so swap the old set for the new one.
  const oldRules = await DNR.getDynamicRules();
  await DNR.updateDynamicRules({
    removeRuleIds: oldRules.map((rule) => rule.id),
    addRules,
  });

  await chrome.action.setBadgeText({ text: enabled ? "ON" : "" });
  await chrome.action.setBadgeBackgroundColor({ color: "#16a34a" });
}

// Rapid changes (e.g. adding two sites quickly) could overlap and create duplicate rule ids.
// Chaining every update onto one promise makes them run one at a time.
let queue: Promise<void> = Promise.resolve();
function scheduleApply(): void {
  queue = queue.then(applyRules).catch((err: unknown) => console.error("applyRules failed:", err));
}

chrome.runtime.onInstalled.addListener(scheduleApply);
chrome.runtime.onStartup.addListener(scheduleApply);
chrome.storage.onChanged.addListener((_changes, area) => {
  if (area === "sync") scheduleApply(); // the popup saved new settings
});
