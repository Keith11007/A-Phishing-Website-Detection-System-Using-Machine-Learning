document.addEventListener('DOMContentLoaded', () => {
  const urlParams = new URLSearchParams(window.location.search);
  const url = urlParams.get('url');

  const urlText = document.getElementById('urlText');
  const closeBtn = document.getElementById('closeBtn');
  const blacklistBtn = document.getElementById('blacklistBtn');

  if (url) urlText.textContent = url;

  // ---- CLOSE BUTTON ----
  closeBtn.addEventListener('click', () => {
    chrome.runtime.sendMessage({ action: "closeWarning" });
  });

  // ---- UNBLACKLIST BUTTON ----
  blacklistBtn.addEventListener('click', () => {
    blacklistBtn.textContent = "Removing...";
    blacklistBtn.disabled = true;

    chrome.runtime.sendMessage({ action: "unblacklistURL", url }, (response) => {
      if (response && response.ok) {
        blacklistBtn.textContent = "Removed ✅ Redirecting...";
        setTimeout(() => {
          window.location.href = url;
        }, 1000);
      } else {
        blacklistBtn.textContent = "Failed — Try Again";
        blacklistBtn.disabled = false;
      }
    });
  });
});
