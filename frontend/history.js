const historyTableBody = document.querySelector("#historyTable tbody");
const clearBtn = document.getElementById("clearHistoryBtn");

// Format timestamp
function formatTimestamp(ts) {
  const date = new Date(ts);
  return date.toLocaleString();
}

// Load history from background
function loadHistory() {
  chrome.runtime.sendMessage({ action: "getHistory" }, (response) => {
    if (response.error) {
      historyTableBody.innerHTML = `<tr><td colspan="4" style="color:#e63946;text-align:center;">Error: ${response.error}</td></tr>`;
      return;
    }

    const history = response.history || [];
    if (!history.length) {
      historyTableBody.innerHTML = `<tr><td colspan="4" style="text-align:center;">No history yet</td></tr>`;
      return;
    }

    historyTableBody.innerHTML = "";
    history.forEach(entry => {
      const tr = document.createElement("tr");
      const label = entry.score > 0.5 ? "bad" : "good";

      tr.innerHTML = `
        <td>${entry.url}</td>
        <td>${entry.score.toFixed(2)}</td>
        <td>${label}</td>
        <td>${formatTimestamp(entry.ts)}</td>
      `;
      historyTableBody.appendChild(tr);
    });
  });
}

// Clear history
function clearHistory() {
  chrome.runtime.sendMessage({ action: "clearHistory", clear: true }, (response) => {
    if (response.error) {
      alert("Failed to clear history: " + response.error);
    } else {
      loadHistory();
    }
  });
}

// Event listener
clearBtn.addEventListener("click", clearHistory);

// Initial load
loadHistory();
