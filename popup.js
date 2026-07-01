const summarizeBtn = document.getElementById("summarize");
const copyBtn = document.getElementById("copy-btn");
const settingsBtn = document.getElementById("settings-btn");
const summaryType = document.getElementById("summary-type");
const result = document.getElementById("result");
const loading = document.getElementById("loading");

const DEFAULT_OLLAMA_URL = "http://localhost:11434";
const MAX_ARTICLE_CHARS = 15000; // keep prompt a reasonable size

settingsBtn.addEventListener("click", () => {
  chrome.runtime.openOptionsPage();
});

copyBtn.addEventListener("click", () => {
  const text = result.innerText;
  navigator.clipboard.writeText(text).then(() => {
    const original = copyBtn.textContent;
    copyBtn.textContent = "Copied!";
    setTimeout(() => (copyBtn.textContent = original), 1500);
  });
});

summarizeBtn.addEventListener("click", async () => {
  setLoading(true);
  result.textContent = "";

  try {
    const { url, model } = await getOllamaConfig();
    if (!model) {
      showError(
        "No Ollama model configured. Click the ⚙️ settings icon to set one up."
      );
      return;
    }

    const articleText = await getArticleText();
    if (!articleText || !articleText.trim()) {
      showError("No article text found on this page.");
      return;
    }

    const summary = await summarizeWithOllama(
      articleText,
      summaryType.value,
      url,
      model
    );

    renderSummary(summary, summaryType.value);
  } catch (err) {
    showError(err.message || "Something went wrong.");
  } finally {
    setLoading(false);
  }
});

function getOllamaConfig() {
  return new Promise((resolve) => {
    chrome.storage.sync.get(["ollamaUrl", "ollamaModel"], (res) => {
      resolve({
        url: (res.ollamaUrl || DEFAULT_OLLAMA_URL).replace(/\/+$/, ""),
        model: res.ollamaModel || null,
      });
    });
  });
}

function getArticleText() {
  return new Promise((resolve, reject) => {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      const tab = tabs[0];
      if (!tab || !tab.id) {
        reject(new Error("Could not find active tab."));
        return;
      }

      chrome.tabs.sendMessage(
        tab.id,
        { type: "GET_ARTICLE_TEXT" },
        (response) => {
          if (chrome.runtime.lastError) {
            reject(
              new Error(
                "Unable to read this page. Try reloading the tab and try again."
              )
            );
            return;
          }
          resolve(response && response.text ? response.text : "");
        }
      );
    });
  });
}

async function summarizeWithOllama(articleText, type, baseUrl, model) {
  const truncated = articleText.slice(0, MAX_ARTICLE_CHARS);

  const instructions = {
    brief: "Summarize the following article in 2-3 concise sentences.",
    detailed:
      "Summarize the following article in a detailed paragraph, covering the main points, context, and any important conclusions.",
    bullets:
      "Summarize the following article as a concise bulleted list (use '- ' at the start of each line) of the key points.",
  };

  const prompt = `${instructions[type] || instructions.brief}\n\nArticle:\n${truncated}`;

  const url = `${baseUrl}/api/chat`;

  let response;
  try {
    response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: model,
        messages: [{ role: "user", content: prompt }],
        stream: false,
      }),
    });
  } catch (err) {
    throw new Error(
      `Could not reach Ollama at ${baseUrl}. Is it running, and did you start it with OLLAMA_ORIGINS set to allow this extension?`
    );
  }

  const data = await response.json();

  if (!response.ok) {
    const message = data?.error || `Request failed (${response.status}).`;
    throw new Error(message);
  }

  const text = data?.message?.content;
  if (!text) {
    throw new Error("No summary returned. Try again.");
  }

  return text.trim();
}

function renderSummary(text, type) {
  if (type === "bullets") {
    const items = text
      .split("\n")
      .map((line) => line.replace(/^[-*]\s*/, "").trim())
      .filter(Boolean);

    result.textContent = "";
    const ul = document.createElement("ul");
    items.forEach((item) => {
      const li = document.createElement("li");
      li.textContent = item;
      ul.appendChild(li);
    });
    result.appendChild(ul);
  } else {
    result.textContent = text;
  }
}

function showError(message) {
  result.textContent = message;
}

function setLoading(isLoading) {
  loading.style.display = isLoading ? "flex" : "none";
  summarizeBtn.disabled = isLoading;
}
