export function createDialogue(audio, onAction) {
  const overlay = document.getElementById('dialogue-overlay');
  const speakerEl = document.getElementById('dialogue-speaker');
  const textEl = document.getElementById('dialogue-text');
  const choicesEl = document.getElementById('dialogue-choices');
  const continueEl = document.getElementById('dialogue-continue');
  const portraitEl = document.getElementById('dialogue-portrait');
  const fallbackEl = document.getElementById('dialogue-portrait-fallback');

  let active = false;
  let graph = null;
  let nodeId = null;
  let speakerName = '';
  let pitch = 300;
  let fullText = '';
  let shown = 0;
  let typeTimer = 0;
  let currentChoices = [];
  let onCloseCb = null;

  function renderNode(id) {
    if (!id || !graph || !graph[id]) {
      close();
      return;
    }
    nodeId = id;
    const node = graph[id];
    fullText = node.text || '';
    shown = 0;
    textEl.textContent = '';
    choicesEl.innerHTML = '';
    currentChoices = [];
    continueEl.style.visibility = 'hidden';

    if (node.action) {
      onAction?.(node.action, speakerName);
    }
  }

  function finishTyping() {
    shown = fullText.length;
    textEl.textContent = fullText;
    const node = graph?.[nodeId];
    if (!node) return;
    choicesEl.innerHTML = '';
    if (node.choices && node.choices.length > 0) {
      currentChoices = node.choices;
      continueEl.style.visibility = 'hidden';
      node.choices.forEach((ch, idx) => {
        const b = document.createElement('button');
        b.className = 'choice-btn';
        const k = document.createElement('span');
        k.className = 'keycap choice-keycap';
        k.textContent = String(idx + 1);
        const lbl = document.createElement('span');
        lbl.textContent = ch.label;
        b.append(k, lbl);
        b.onclick = () => pickChoice(idx);
        choicesEl.appendChild(b);
      });
    } else {
      continueEl.style.visibility = 'visible';
    }
  }

  function pickChoice(idx) {
    const ch = currentChoices[idx];
    if (!ch) return;
    audio?.playUiClick?.();
    if (ch.action) onAction?.(ch.action, speakerName);
    if (ch.next) renderNode(ch.next);
    else close();
  }

  function open({ speaker, graph: g, portraitUrl, pitch: p = 300, onClose }) {
    active = true;
    speakerName = speaker;
    graph = g;
    pitch = p;
    onCloseCb = onClose || null;
    speakerEl.textContent = speaker;
    if (portraitUrl) {
      portraitEl.src = portraitUrl;
      portraitEl.style.display = 'block';
      fallbackEl.style.display = 'none';
    } else {
      portraitEl.style.display = 'none';
      fallbackEl.textContent = speaker.charAt(0).toUpperCase();
      fallbackEl.style.display = 'block';
    }
    overlay.hidden = false;
    renderNode('start');
  }

  function close() {
    active = false;
    graph = null;
    nodeId = null;
    overlay.hidden = true;
    const cb = onCloseCb;
    onCloseCb = null;
    cb?.();
  }

  function advance() {
    if (!active) return;
    if (shown < fullText.length) {
      finishTyping();
      return;
    }
    if (currentChoices.length > 0) return; // wait for choice
    const node = graph?.[nodeId];
    if (node?.next) renderNode(node.next);
    else close();
  }

  window.addEventListener('keydown', (e) => {
    if (!active) return;
    if (e.code === 'KeyE' || e.code === 'Space' || e.code === 'Enter') {
      e.preventDefault();
      advance();
    } else if (e.code === 'Digit1' && currentChoices[0]) pickChoice(0);
    else if (e.code === 'Digit2' && currentChoices[1]) pickChoice(1);
    else if (e.code === 'Digit3' && currentChoices[2]) pickChoice(2);
    else if (e.code === 'Escape') close();
  });

  overlay.addEventListener('click', (e) => {
    if (e.target.closest('.choice-btn')) return;
    advance();
  });

  return {
    isOpen: () => active,
    open,
    close,
    update(dt) {
      if (!active || shown >= fullText.length) return;
      typeTimer -= dt;
      while (typeTimer <= 0 && shown < fullText.length) {
        shown++;
        typeTimer = 0.022;
        if (shown % 3 === 0) audio?.playVoiceChatter?.(speakerName);
      }
      textEl.textContent = fullText.slice(0, shown);
      if (shown >= fullText.length) finishTyping();
    },
  };
}
