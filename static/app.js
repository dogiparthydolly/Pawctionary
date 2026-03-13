const pages = ["home", "disclaimer", "privacy"];

function showPage(name) {
  pages.forEach((p) => {
    const el = document.getElementById("page-" + p);
    if (el) el.hidden = p !== name;
  });
}

function handleRoute() {
  const hash = window.location.hash.replace("#", "");
  if (pages.includes(hash)) {
    showPage(hash);
  } else {
    showPage("home");
  }
}

window.addEventListener("hashchange", handleRoute);
handleRoute();

const form = document.getElementById("ask-form");
const input = document.getElementById("question-input");
const btn = document.getElementById("ask-btn");
const loading = document.getElementById("loading");
const errorEl = document.getElementById("error");
const answerCard = document.getElementById("answer-card");
const answerContent = document.getElementById("answer-content");

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const question = input.value.trim();
  if (!question) return;

  btn.disabled = true;
  btn.textContent = "Thinking...";
  loading.hidden = false;
  errorEl.hidden = true;
  answerCard.hidden = true;

  try {
    const res = await fetch("/api/ask", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question }),
    });

    const data = await res.json();

    if (!res.ok) {
      errorEl.textContent = data.error || "Something went wrong.";
      errorEl.hidden = false;
    } else {
      answerContent.innerHTML = formatAnswer(data.answer);
      answerCard.hidden = false;
    }
  } catch {
    errorEl.textContent = "Unable to connect to the server. Please try again.";
    errorEl.hidden = false;
  } finally {
    btn.disabled = false;
    btn.textContent = "Ask Pawctionary";
    loading.hidden = true;
  }
});

function formatAnswer(text) {
  let html = escapeHtml(text);
  // Convert markdown-style links [text](url) to clickable links
  html = html.replace(
    /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g,
    '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>'
  );
  // Convert bare URLs to clickable links (not already inside an href)
  html = html.replace(
    /(?<!="|&quot;|">)(https?:\/\/[^\s<&]+)/g,
    '<a href="$1" target="_blank" rel="noopener noreferrer">$1</a>'
  );
  // Convert **bold** to <strong>
  html = html.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
  // Convert newlines to <br>
  html = html.replace(/\n/g, "<br />");
  return html;
}

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}
