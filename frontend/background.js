// =======================
// CONFIG
// =======================

// --- Added for toggle ---
let enabled = true;

// Load toggle state from chrome.storage
chrome.storage.sync.get({ autoScanEnabled: true }, data => {
  enabled = !!data.autoScanEnabled;
});

// Listen for toggle changes
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "sync" && changes.autoScanEnabled) {
    enabled = changes.autoScanEnabled.newValue;
  }
});


// Backend URL

const backend = "http://127.0.0.1:5000";

// Cache lists
let allowlist = [];
let blacklist = [];

// =======================
// Fetch Block (Utility) - Wraps fetch in a try/catch to prevent the extension from breaking if backend is down.
// =======================
async function safeFetch(url, options = {}) {
  try {
    const resp = await fetch(url, options);
    return await resp.json();
  } catch (e) {
    console.warn("Fetch error:", e);
    return null;
  }
}

// =======================
// Load Lists Once + Auto reload timer
// Fetches allowlist & blacklist from backend at startup and every minute
// =======================
async function loadLists() {
  allowlist = await safeFetch(`${backend}/allowlist`) || [];
  blacklist = await safeFetch(`${backend}/blacklist`) || [];
}

loadLists();

chrome.alarms.create("reloadLists", { periodInMinutes: 1 });
chrome.alarms.onAlarm.addListener(a => {
  if (a.name === "reloadLists") loadLists();
});

// =======================
// URL CHECK HANDLER
// =======================
async function handleURL(tabId, url) {
  if (!enabled) return;                 // <-- toggle checked here
  if (!url) return;
  if (url.startsWith("chrome://") || url.startsWith("chrome-extension://")) return; // skip  internal URLs

  // ---- BYPASS CHECK (added) ----
  try {
    const u = new URL(url);
    if (u.searchParams.get("bypass") === "1") {
      return; // Skip ML, skip blacklist, skip allowlist
    }
  } catch (e) {}

  const clean = url.toLowerCase();

  // ----  BLACKLIST CHECK ----
  if (blacklist.some(item => clean.includes(item))) {

    // increase blocked count in storage
    chrome.storage.sync.get({ blockedTotal: 0 }, data => {
      chrome.storage.sync.set({ blockedTotal: data.blockedTotal + 1 });
    });

    chrome.tabs.update(tabId, {
      url: chrome.runtime.getURL(`warning.html?url=${encodeURIComponent(url)}`)
    });
    return;
  }

  // ---- ALLOWLIST CHECK ----
  if (allowlist.some(item => clean.includes(item))) {
    return; // allowed
  }

  // ---- ML CHECK ----
  const result = await safeFetch(`${backend}/api/check_url`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ url })
  });

  //backend results 
  if (!result || result.error) return;

  const backendLabel = result.label;      // "good" or "bad"
  const backendScore = result.prediction; // float 0–1

  console.log("Backend ML:", { backendLabel, backendScore });

  if (backendLabel === "bad") {

    // increase blocked count in storage
    chrome.storage.sync.get({ blockedTotal: 0 }, data => {
      chrome.storage.sync.set({ blockedTotal: data.blockedTotal + 1 });
    });

    chrome.tabs.update(tabId, {
      url: chrome.runtime.getURL(
        `interstitial.html?url=${encodeURIComponent(url)}&score=${encodeURIComponent(backendScore)}`
      )
    });
  }
}

// =======================
// EVENT LISTENERS - Both call handleURL
// =======================
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (!enabled) return;                // <-- toggle checked here
  if (changeInfo.status === "loading" && tab.url) {
    handleURL(tabId, tab.url);
  }
});

chrome.tabs.onActivated.addListener(async activeInfo => {
  if (!enabled) return;                // <-- toggle checked here
  const tab = await chrome.tabs.get(activeInfo.tabId);
  if (tab && tab.url) handleURL(tab.id, tab.url);
});

// =======================
// MESSAGE HANDLERS
// =======================
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  // --- Close tab ---
  if (msg.action === "closeTab") {
    if (sender.tab?.id) chrome.tabs.remove(sender.tab.id);
    sendResponse({ ok: true });
    return true;
  }

  // --- Proceed anyway ( adds ?bypass=1 and reloads tab) ---
  if (msg.action === "proceedTab") {
    const urlObj = new URL(sender.tab.url);
    const params = new URLSearchParams(urlObj.search);
    const realURL = params.get("url");

    if (!realURL) {
      sendResponse({ error: "No original URL found" });
      return true;
    }

    // Add bypass=1 flag to skip checks
    const bypassURL = realURL.includes("?")
      ? realURL + "&bypass=1"
      : realURL + "?bypass=1";

    chrome.tabs.update(sender.tab.id, { url: bypassURL });
    sendResponse({ ok: true });
    return true;
  }

  // --- Blacklist URL ---
  if (msg.action === "blacklistURL") {
    fetch(`${backend}/blacklist`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url: msg.url })
    }).then(() => loadLists()); // reload lists

    sendResponse({ ok: true });
    return true;
  }

  // Helper for settings panel
  async function handleFetch(url, options) {
    const resp = await fetch(url, options);
    const data = await resp.json();
    if (!resp.ok) throw new Error(data.error || `HTTP ${resp.status}`);
    return data;
  }

  // ---- ALLOWLIST ----
  if (msg.action === "getAllowlist") {
    (async () => {
      try { sendResponse({ allowlist: await handleFetch(`${backend}/allowlist`) }); }
      catch (e) { sendResponse({ error: e.message }); }
    })();
    return true;
  }

  if (msg.action === "addAllowlist") {
    (async () => {
      try {
        await handleFetch(`${backend}/allowlist`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ url: msg.url })
        });
        loadLists();
        sendResponse({ ok: true });
      } catch (e) { sendResponse({ error: e.message }); }
    })();
    return true;
  }

  if (msg.action === "removeAllowlist") {
    (async () => {
      try {
        await handleFetch(`${backend}/allowlist/remove`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ url: msg.url })
        });
        loadLists();
        sendResponse({ ok: true });
      } catch (e) { sendResponse({ error: e.message }); }
    })();
    return true;
  }

  // ---- BLACKLIST ----
  if (msg.action === "getBlacklist") {
    (async () => {
      try { sendResponse({ blacklist: await handleFetch(`${backend}/blacklist`) }); }
      catch (e) { sendResponse({ error: e.message }); }
    })();
    return true;
  }

  if (msg.action === "addBlacklist") {
    (async () => {
      try {
        await handleFetch(`${backend}/blacklist`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ url: msg.url })
        });
        loadLists();
        sendResponse({ ok: true });
      } catch (e) { sendResponse({ error: e.message }); }
    })();
    return true;
  }

  if (msg.action === "removeBlacklist") {
    (async () => {
      try {
        await handleFetch(`${backend}/blacklist/remove`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ url: msg.url })
        });
        loadLists();
        sendResponse({ ok: true });
      } catch (e) { sendResponse({ error: e.message }); }
    })();
    return true;
  }

  // ---- HISTORY ----
  if (msg.action === "getHistory") {
    (async () => {
      try { sendResponse({ history: await handleFetch(`${backend}/history`) }); }
      catch (e) { sendResponse({ error: e.message }); }
    })();
    return true;
  }

  if (msg.action === "clearHistory") {
    (async () => {
      try {
        await handleFetch(`${backend}/history`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ clear: true })
        });
        sendResponse({ success: true });
      } catch (e) { sendResponse({ error: e.message }); }
    })();
    return true;
  }

  // --- Close warning tab ---
  if (msg.action === "closeWarning") {
    if (sender.tab?.id) chrome.tabs.remove(sender.tab.id);
    sendResponse({ ok: true });
    return true;
  }

  // --- Unblacklist URL from warning page ---
  if (msg.action === "unblacklistURL") {
    (async () => {
      try {
        await fetch(`${backend}/blacklist/remove`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ url: msg.url })
        });
        await loadLists();
        sendResponse({ ok: true });
      } catch (e) {
        sendResponse({ error: e.message });
      }
    })();
    return true;
  }
});
