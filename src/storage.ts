// Shared settings logic, used by both the background worker and the popup.

export interface Settings {
  enabled: boolean; // the main on/off switch (like Amphetamine)
  sites: string[]; // domains to block, e.g. "facebook.com"
}

export const DEFAULT_SETTINGS: Settings = {
  enabled: true,
  sites: ["facebook.com", "fb.com"],
};

// chrome.storage.sync syncs settings across every Chrome where you're signed in.
// Passing DEFAULT_SETTINGS to get() fills in any missing key with its default.
export async function getSettings(): Promise<Settings> {
  return (await chrome.storage.sync.get(DEFAULT_SETTINGS)) as Settings;
}

export async function saveSettings(patch: Partial<Settings>): Promise<void> {
  await chrome.storage.sync.set(patch);
}

// "https://www.Facebook.com/home?x=1" -> "facebook.com". Returns null if the input isn't a domain.
export function normalizeDomain(input: string): string | null {
  const host = input
    .trim()
    .toLowerCase()
    .replace(/^[a-z]+:\/\//, "") // drop the protocol
    .replace(/^www\./, "")
    .split(/[/?#:]/)[0]; // drop path, query, port
  return /^([a-z0-9-]+\.)+[a-z]{2,}$/.test(host) ? host : null;
}
