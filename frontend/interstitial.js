// -------------------- UTILITY --------------------
function getQueryParams() {
  const params = {};
  location.search.substring(1).split("&").forEach(pair => {
    const [k, v] = pair.split("=");
    if (k) params[decodeURIComponent(k)] = decodeURIComponent(v || "");
  });
  return params;
}

// -------------------- MAIN --------------------
const params = getQueryParams();
document.getElementById('urlText').textContent = params.url || '-';
document.getElementById('scoreText').textContent = params.score || '0.0';

// -------------------- BUTTONS --------------------
const closeBtn = document.getElementById('closeBtn');
const proceedBtn = document.getElementById('proceedBtn');
const blacklistBtn = document.getElementById('blacklistBtn');

// Close button closes the phishing tab
closeBtn.addEventListener('click', () => {
  if (window.chrome && chrome.runtime && chrome.runtime.sendMessage) {
    chrome.runtime.sendMessage({ action: "closeTab" }, () => {
      window.close();
    });
  } else {
    window.close();
  }
});

// Proceed button
proceedBtn.addEventListener('click', () => {
  if (window.chrome && chrome.runtime && chrome.runtime.sendMessage) {
    chrome.runtime.sendMessage({ action: "proceedTab" }, () => {
    });
  } else {
    window.close();
  }
});

// Blacklist button
blacklistBtn.addEventListener('click', async () => {
  const url = params.url;
  if (!url) return;

  // Trigger flash animation
  blacklistBtn.classList.add('clicked');

  try {
    await new Promise(resolve => setTimeout(resolve, 50)); // slight delay for animation
    if (window.chrome && chrome.runtime && chrome.runtime.sendMessage) {
      chrome.runtime.sendMessage({ action: "blacklistURL", url }, (resp) => {
        if (resp && resp.ok) {
          blacklistBtn.textContent = "Added ✅";
          setTimeout(() => {
            blacklistBtn.textContent = "🚫 Blacklist URL";
            blacklistBtn.classList.remove('clicked');
          }, 1200);
        } else {
          blacklistBtn.textContent = "Error ❌";
          setTimeout(() => {
            blacklistBtn.textContent = "🚫 Blacklist URL";
            blacklistBtn.classList.remove('clicked');
          }, 1500);
        }
      });
    }
  } catch (e) {
    console.error("Failed to blacklist URL", e);
  }
});

// Whitelist button (hidden by default)
const allowlistBtn = document.getElementById('allowlistBtn');

allowlistBtn.addEventListener('click', async () => {
  const url = params.url;
  if (!url) return;

  allowlistBtn.textContent = "Adding...";
  
  chrome.runtime.sendMessage({ action: "addAllowlist", url }, (resp) => {
    if (resp && resp.ok) {
      allowlistBtn.textContent = "Whitelisted ✅";
      setTimeout(() => {
        allowlistBtn.textContent = "✔️ Whitelist URL";
      }, 1200);
    } else {
      allowlistBtn.textContent = "Error ❌";
      setTimeout(() => {
        allowlistBtn.textContent = "✔️ Whitelist URL";
      }, 1200);
    }
  });
});
