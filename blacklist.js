const blackListEl = document.getElementById("blacklist");
const addBtn = document.getElementById("addBlack");
const newBlackInput = document.getElementById("newBlackInput");

// Render blacklist items
function renderList(items) {
  blackListEl.innerHTML = "";
  if (!items || !items.length) {
    blackListEl.innerHTML = "<li><span>No entries</span></li>";
    return;
  }
  items.forEach((url) => {
    const li = document.createElement("li");
    const span = document.createElement("span");
    span.textContent = url;

    const removeBtn = document.createElement("button");
    removeBtn.textContent = "🗑";
    removeBtn.addEventListener("click", () => removeBlack(url));

    li.appendChild(span);
    li.appendChild(removeBtn);
    blackListEl.appendChild(li);
  });
}

// Load blacklist from background
function loadBlacklist() {
  chrome.runtime.sendMessage({ action: "getBlacklist" }, (response) => {
    if (response.error) {
      blackListEl.innerHTML = `<li><span style="color:#e63946;">Error: ${response.error}</span></li>`;
      return;
    }
    renderList(response.blacklist || []);
  });
}

// Add new blacklist entry
addBtn.addEventListener("click", () => {
  const url = newBlackInput.value.trim();
  if (!url) return;
  chrome.runtime.sendMessage({ action: "addBlacklist", url }, (response) => {
    if (response.error) {
      alert("Add failed: " + response.error);
    } else {
      newBlackInput.value = "";
      loadBlacklist();
    }
  });
});

// Remove blacklist entry
function removeBlack(url) {
  chrome.runtime.sendMessage({ action: "removeBlacklist", url }, (response) => {
    if (response.error) {
      alert("Remove failed: " + response.error);
    } else {
      loadBlacklist();
    }
  });
}

// Initial load
loadBlacklist();
