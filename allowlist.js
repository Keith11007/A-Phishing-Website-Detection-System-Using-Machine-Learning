const allowListEl = document.getElementById("allowlist");
const addBtn = document.getElementById("addAllow");
const newAllowInput = document.getElementById("newAllowInput");

// ------------------ Render allowlist items ------------------
function renderList(items) {
  allowListEl.innerHTML = "";
  if (!items || !items.length) {
    allowListEl.innerHTML = "<li><span>No entries</span></li>";
    return;
  }

  items.forEach((url) => {
    const li = document.createElement("li");
    const span = document.createElement("span");
    span.textContent = url;

    const removeBtn = document.createElement("button");
    removeBtn.textContent = "🗑"; // Trash emoji
    removeBtn.style.color = "#ff5555"; // Red for remove
    removeBtn.addEventListener("click", () => removeAllow(url));

    li.appendChild(span);
    li.appendChild(removeBtn);
    allowListEl.appendChild(li);
  });
}

// ------------------ Load allowlist from background ------------------
function loadAllowlist() {
  chrome.runtime.sendMessage({ action: "getAllowlist" }, (response) => {
    if (response.error) {
      allowListEl.innerHTML = `<li><span style="color:#ff5555;">Error: ${response.error}</span></li>`;
      return;
    }
    renderList(response.allowlist || []);
  });
}

// ------------------ Add new allowlist entry ------------------
addBtn.addEventListener("click", () => {
  const url = newAllowInput.value.trim();
  if (!url) return;

  chrome.runtime.sendMessage({ action: "addAllowlist", url }, (response) => {
    if (response.error) {
      alert("Add failed: " + response.error);
    } else {
      newAllowInput.value = "";
      loadAllowlist();
    }
  });
});

// ------------------ Remove allowlist entry ------------------
function removeAllow(url) {
  chrome.runtime.sendMessage({ action: "removeAllowlist", url }, (response) => {
    if (response.error) {
      alert("Remove failed: " + response.error);
    } else {
      loadAllowlist();
    }
  });
}

// ------------------ Initial load ------------------
loadAllowlist();
