# AI Article Summarizer - Ollama

A Chrome Extension that summarizes web articles using a locally running Ollama Large Language Model (LLM). It extracts the main content of a webpage and generates concise summaries without requiring any cloud API or API key.

## ✨ Features

- 📝 One-click article summarization
- 🤖 Powered by Ollama (Local LLM)
- 🔒 Privacy-friendly (runs locally)
- ⚡ Fast AI summaries
- 🌐 Works on supported article pages
- ⚙️ Configurable Ollama server and model

## 🛠️ Tech Stack

- JavaScript
- HTML
- CSS
- Chrome Extensions (Manifest V3)
- Ollama
- Llama 3.2

## 📦 Installation

1. Install Ollama.
2. Pull a model:

```bash
ollama pull llama3.2
```

3. Start Ollama:

```bash
ollama serve
```

4. Load this extension:
   - Open `chrome://extensions`
   - Enable **Developer Mode**
   - Click **Load unpacked**
   - Select this project folder

## ⚙️ Configuration

- **Ollama Server URL:** `http://localhost:11434`
- **Model:** `llama3.2:latest`

Click **Save** and **Test Connection**.

## 📁 Project Structure

```
AI ARTICLE SUMMARIZER-Ollama/
├── background.js
├── content.js
├── logo.png
├── manifest.json
├── options.html
├── options.js
├── popup.html
├── popup.js
└── README.md
```

## 🚀 Future Improvements

- Multiple summary modes
- PDF export
- Summary history
- Dark mode
- Multi-language support
- Text-to-speech

## 📄 License

This project is licensed under the MIT License.