const urlInput = document.getElementById("ollama-url");
const modelInput = document.getElementById("ollama-model");
const saveBtn = document.getElementById("save-btn");
const testBtn = document.getElementById("test-btn");
const status = document.getElementById("status");

const DEFAULT_URL = "http://localhost:11434";

// Load any previously saved settings
chrome.storage.sync.get(["ollamaUrl", "ollamaModel"], (result) => {
  urlInput.value = result.ollamaUrl || DEFAULT_URL;
  if (result.ollamaModel) {
    modelInput.value = result.ollamaModel;
  }
});

saveBtn.addEventListener("click", () => {
  const url = (urlInput.value.trim() || DEFAULT_URL).replace(/\/+$/, "");
  const model = modelInput.value.trim();

  if (!model) {
    showStatus("Please enter a model name (e.g. llama3.2).", "error");
    return;
  }

  chrome.storage.sync.set({ ollamaUrl: url, ollamaModel: model }, () => {
    if (chrome.runtime.lastError) {
      showStatus("Failed to save: " + chrome.runtime.lastError.message, "error");
      return;
    }
    showStatus("Settings saved successfully.", "success");
  });
});

testBtn.addEventListener("click", async () => {
  const url = (urlInput.value.trim() || DEFAULT_URL).replace(/\/+$/, "");
  showStatus("Testing connection...", "");

  try {
    const res = await fetch(`${url}/api/tags`);
    if (!res.ok) {
      throw new Error(`Server responded with ${res.status}`);
    }
    const data = await res.json();
    const models = (data.models || []).map((m) => m.name).join(", ");
    showStatus(
      models
        ? `Connected! Available models: ${models}`
        : "Connected, but no models found. Run 'ollama pull <model>' first.",
      "success"
    );
  } catch (err) {
    showStatus(
      "Could not connect. Is Ollama running with OLLAMA_ORIGINS set? (" +
        err.message +
        ")",
      "error"
    );
  }
});

function showStatus(message, type) {
  status.textContent = message;
  status.className = type;
  if (type === "success") {
    setTimeout(() => {
      status.textContent = "";
      status.className = "";
    }, 5000);
  }
}
