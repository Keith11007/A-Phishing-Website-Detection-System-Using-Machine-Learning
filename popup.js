document.addEventListener("DOMContentLoaded", () => {
  const autoToggle = document.getElementById("autoToggle");
  const checkBtn = document.getElementById("checkBtn");
  const urlInput = document.getElementById("urlInput");
  const manualResult = document.getElementById("manualResult");
  const blockedCount = document.getElementById("blockedCount");
  const lastScan = document.getElementById("lastScan");
  const openAllowlist = document.getElementById("openAllowlist");
  const openBlacklist = document.getElementById("openBlacklist");
  const openHistory = document.getElementById("openHistory");

  // Load auto scan toggle and blocked total
  chrome.storage.sync.get({autoScanEnabled:true, blockedTotal:0}, data => {
    autoToggle.checked = !!data.autoScanEnabled;
    blockedCount.textContent = data.blockedTotal || 0;
  });

  autoToggle.addEventListener("change", () => {
    chrome.storage.sync.set({autoScanEnabled: autoToggle.checked});
  });

  // Manual URL check
  checkBtn.addEventListener("click", () => {
    const url = urlInput.value.trim();
    if (!url) return;

    manualResult.textContent = "Checking...";
    manualResult.className = "result";

    fetch(`http://127.0.0.1:5000/api/check_url`, {
      method: "POST",
      headers: {"Content-Type":"application/json"},
      body: JSON.stringify({url})
    })
    .then(r => r.json())
    .then(data => {
      if (data.label === "bad") {
        manualResult.textContent = `⚠️ Unsafe (score ${data.prediction.toFixed(3)})`;
        manualResult.classList.add("bad");
      } else {
        manualResult.textContent = `✅ Safe (score ${data.prediction.toFixed(3)})`;
        manualResult.classList.add("good");
      }
      lastScan.textContent = new Date().toLocaleTimeString();
    })
    .catch(err => {
      manualResult.textContent = `Error: ${err.message}`;
      manualResult.classList.add("bad");
    });
  });

  // Open allowlist page
  openAllowlist.addEventListener("click", () => {
    chrome.tabs.create({url: chrome.runtime.getURL("allowlist.html")});
  });

  // Open blacklist page
  openBlacklist.addEventListener("click", () => {
    chrome.tabs.create({url: chrome.runtime.getURL("blacklist.html")});
  });

  // Open history page
  openHistory.addEventListener("click", () => {
    chrome.tabs.create({url: chrome.runtime.getURL("history.html")});
  });
});
