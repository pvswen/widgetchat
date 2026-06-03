(function () {
  "use strict";

  var script =
    document.currentScript ||
    document.querySelector('script[src*="widget.js"][src*="token="]');

  if (!script) {
    return;
  }

  var scriptUrl = new URL(script.getAttribute("src") || "", window.location.href);
  var token = scriptUrl.searchParams.get("token") || script.getAttribute("data-token");
  var baseUrl = scriptUrl.origin;

  if (!token || document.querySelector('[data-widgetchat-token="' + token + '"]')) {
    return;
  }

  var state = {
    open: false,
    loading: false,
    name: "WidgetChat",
    color: "#1f7a5f",
    welcomeMessage: "Olá! Como posso ajudar?",
  };

  function storageGet(key) {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  }

  function storageSet(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch {
      return undefined;
    }
  }

  function getVisitorId() {
    var key = "widgetchat:visitor";
    var existing = storageGet(key);

    if (existing) {
      return existing;
    }

    var id = "visitor_" + Math.random().toString(36).slice(2) + Date.now().toString(36);
    storageSet(key, id);
    return id;
  }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) {
      node.className = className;
    }
    if (text) {
      node.textContent = text;
    }
    return node;
  }

  function readTranscript(key) {
    var raw = storageGet(key);

    if (!raw) {
      return [];
    }

    try {
      var parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) {
        return [];
      }
      return parsed
        .filter(function (message) {
          return message && typeof message.role === "string" && typeof message.text === "string";
        })
        .slice(-20);
    } catch {
      return [];
    }
  }

  function persistTranscript(key, transcript) {
    storageSet(key, JSON.stringify(transcript.slice(-20)));
  }

  var visitorId = getVisitorId();
  var sessionStorageKey = "widgetchat:session:" + token;
  var sessionId = storageGet(sessionStorageKey);
  var transcriptStorageKey = "widgetchat:messages:" + token;
  var transcript = readTranscript(transcriptStorageKey);
  var host = el("div");
  host.setAttribute("data-widgetchat-token", token);
  document.body.appendChild(host);

  var root = host.attachShadow ? host.attachShadow({ mode: "open" }) : host;

  var style = el("style");
  style.textContent = [
    ":host{all:initial}",
    ".wc-root,.wc-root *{box-sizing:border-box}",
    ".wc-root{position:fixed;right:20px;bottom:20px;z-index:2147483000;font-family:Arial,Helvetica,sans-serif;color:#151a17}",
    ".wc-launcher{width:60px;height:60px;border:0;border-radius:999px;background:var(--wc-color);color:#fff;box-shadow:0 18px 42px rgba(15,62,48,.28),0 0 0 1px rgba(255,255,255,.35) inset;display:grid;place-items:center;cursor:pointer;transition:transform .18s ease,box-shadow .18s ease}",
    ".wc-launcher:hover{transform:translateY(-2px);box-shadow:0 22px 48px rgba(15,62,48,.34),0 0 0 1px rgba(255,255,255,.42) inset}",
    ".wc-launcher svg{width:27px;height:27px}",
    ".wc-panel{position:absolute;right:0;bottom:76px;width:min(390px,calc(100vw - 32px));height:min(640px,calc(100vh - 120px));background:#fff;border:1px solid #dce3dc;border-radius:8px;box-shadow:0 28px 70px rgba(21,26,23,.24);overflow:hidden;display:none;grid-template-rows:auto 1fr auto}",
    ".wc-panel.is-open{display:grid}",
    ".wc-header{background:var(--wc-color);color:#fff;padding:16px;display:flex;align-items:center;justify-content:space-between;gap:12px}",
    ".wc-title{font-size:15px;font-weight:700;line-height:1.2;margin:0}",
    ".wc-subtitle{font-size:12px;line-height:1.2;margin:4px 0 0;opacity:.88}",
    ".wc-close{border:1px solid rgba(255,255,255,.22);background:rgba(255,255,255,.12);color:#fff;border-radius:8px;width:34px;height:34px;cursor:pointer;font-size:22px;line-height:30px;transition:background .18s ease}",
    ".wc-close:hover{background:rgba(255,255,255,.2)}",
    ".wc-messages{padding:16px;background:linear-gradient(180deg,#f7fbf7,#f3f6ef);overflow:auto;display:flex;flex-direction:column;gap:10px}",
    ".wc-message{max-width:86%;border-radius:8px;padding:10px 12px;font-size:14px;line-height:1.45;white-space:pre-wrap;overflow-wrap:anywhere;box-shadow:0 10px 22px rgba(21,26,23,.06)}",
    ".wc-message.assistant{align-self:flex-start;background:#fff;border:1px solid #e5ebe4;color:#282f2a}",
    ".wc-message.user{align-self:flex-end;background:var(--wc-color);color:#fff}",
    ".wc-form{display:grid;grid-template-columns:1fr auto;gap:8px;padding:12px;border-top:1px solid #e5ebe4;background:#fff}",
    ".wc-input{min-width:0;border:1px solid #dce3dc;border-radius:8px;padding:11px 12px;font-size:14px;outline:none;color:#151a17;background:#fff}",
    ".wc-input:focus{border-color:var(--wc-color);box-shadow:0 0 0 3px rgba(31,122,95,.16)}",
    ".wc-send{border:0;border-radius:8px;background:#151a17;color:#fff;padding:0 14px;font-size:14px;font-weight:700;cursor:pointer;transition:background .18s ease,transform .18s ease}",
    ".wc-send:hover{background:#26312b;transform:translateY(-1px)}",
    ".wc-send:disabled{opacity:.58;cursor:not-allowed}",
    "@media (max-width:480px){.wc-root{right:16px;bottom:16px}.wc-panel{right:-4px;bottom:72px;height:min(590px,calc(100vh - 108px))}}",
  ].join("");

  var container = el("div", "wc-root");
  container.style.setProperty("--wc-color", state.color);

  var panel = el("section", "wc-panel");
  panel.id = "widgetchat-panel";
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-label", "Chat WidgetChat");

  var header = el("div", "wc-header");
  var headerText = el("div");
  var title = el("p", "wc-title", state.name);
  var subtitle = el("p", "wc-subtitle", "Online");
  var closeButton = el("button", "wc-close", "×");
  closeButton.type = "button";
  closeButton.setAttribute("aria-label", "Fechar chat");
  headerText.appendChild(title);
  headerText.appendChild(subtitle);
  header.appendChild(headerText);
  header.appendChild(closeButton);

  var messages = el("div", "wc-messages");
  messages.setAttribute("aria-live", "polite");
  var form = el("form", "wc-form");
  var input = el("input", "wc-input");
  input.type = "text";
  input.placeholder = "Digite sua mensagem";
  input.autocomplete = "off";
  input.maxLength = 2000;
  var send = el("button", "wc-send", "Enviar");
  send.type = "submit";
  form.appendChild(input);
  form.appendChild(send);

  var launcher = el("button", "wc-launcher");
  launcher.type = "button";
  launcher.setAttribute("aria-label", "Abrir chat");
  launcher.setAttribute("aria-controls", "widgetchat-panel");
  launcher.setAttribute("aria-expanded", "false");
  launcher.innerHTML =
    '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 6.8C5 5.25 6.25 4 7.8 4h8.4C17.75 4 19 5.25 19 6.8v5.4c0 1.55-1.25 2.8-2.8 2.8h-3.83L8.4 18.3c-.45.38-1.15.06-1.15-.53V15H7.8C6.25 15 5 13.75 5 12.2V6.8Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M8.4 8.4h7.2M8.4 11h5.1" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';

  panel.appendChild(header);
  panel.appendChild(messages);
  panel.appendChild(form);
  container.appendChild(panel);
  container.appendChild(launcher);
  root.appendChild(style);
  root.appendChild(container);

  function appendMessage(role, text, shouldPersist) {
    var message = el("div", "wc-message " + role);
    message.textContent = text;
    messages.appendChild(message);
    messages.scrollTop = messages.scrollHeight;

    if (shouldPersist !== false) {
      transcript.push({ role: role, text: text });
      persistTranscript(transcriptStorageKey, transcript);
    }

    return message;
  }

  function applyConfig(config) {
    state.name = config.name || state.name;
    state.color = config.color || state.color;
    state.welcomeMessage = config.welcomeMessage || state.welcomeMessage;
    container.style.setProperty("--wc-color", state.color);
    title.textContent = state.name;

    if (!messages.childNodes.length) {
      if (transcript.length) {
        transcript.forEach(function (message) {
          appendMessage(message.role, message.text, false);
        });
      } else {
        appendMessage("assistant", state.welcomeMessage);
      }
    }
  }

  function setOpen(open) {
    state.open = open;
    panel.classList.toggle("is-open", open);
    launcher.setAttribute("aria-label", open ? "Fechar chat" : "Abrir chat");
    launcher.setAttribute("aria-expanded", open ? "true" : "false");

    if (open) {
      window.setTimeout(function () {
        input.focus();
      }, 60);
    }
  }

  function setLoading(loading) {
    state.loading = loading;
    input.disabled = loading;
    send.disabled = loading;
    send.textContent = loading ? "..." : "Enviar";
  }

  async function sendMessage(text) {
    appendMessage("user", text);
    setLoading(true);
    var loadingMessage = appendMessage("assistant", "Digitando...", false);

    try {
      var response = await fetch(baseUrl + "/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          token: token,
          visitorId: visitorId,
          sessionId: sessionId,
          message: text,
        }),
      });

      var payload = await response.json();

      if (!response.ok) {
        throw new Error(payload.error || "Erro no chat");
      }

      sessionId = payload.sessionId;
      storageSet(sessionStorageKey, sessionId);
      transcript.push({ role: "assistant", text: payload.reply || "Não consegui responder agora." });
      persistTranscript(transcriptStorageKey, transcript);
      loadingMessage.textContent = payload.reply || "Não consegui responder agora.";
    } catch {
      loadingMessage.textContent = "Não foi possível responder agora. Tente novamente em instantes.";
    } finally {
      setLoading(false);
      input.focus();
    }
  }

  launcher.addEventListener("click", function () {
    setOpen(!state.open);
  });

  closeButton.addEventListener("click", function () {
    setOpen(false);
  });

  root.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      setOpen(false);
    }
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    var text = input.value.trim();

    if (!text || state.loading) {
      return;
    }

    input.value = "";
    sendMessage(text);
  });

  fetch(baseUrl + "/api/widget-config?token=" + encodeURIComponent(token))
    .then(function (response) {
      if (!response.ok) {
        throw new Error("Configuração indisponível");
      }
      return response.json();
    })
    .then(applyConfig)
    .catch(function () {
      applyConfig(state);
    });
})();
