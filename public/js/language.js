(() => {
  const english = window.learningIotEnglish;
  const button = document.getElementById('language-toggle');
  const meta = document.querySelector('meta[name=description]');
  const textMemory = new WeakMap();
  const attrMemory = new WeakMap();
  const labels = ['aria-label', 'placeholder', 'title', 'alt'];
  const escaped = text => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const patterns = Object.entries(english)
    .filter(([key]) => key.includes('{_}'))
    .map(([key, value]) => [new RegExp('^' + key.split('{_}').map(escaped).join('(.+?)') + '$'), value, key])
    .sort((a,b) => b[0].source.length - a[0].source.length);
  let locale = 'en';
  try { if (localStorage.getItem('learningiot-language') === 'id') locale = 'id'; } catch {}

  function translate(text, depth = 0) {
    const key = text.trim().replace(/\s+/g, ' ');
    if (!key || locale === 'id') return text;
    let value = Object.hasOwn(english, key) ? english[key] : undefined;
    if (value === undefined) {
      for (const [pattern, template, source] of patterns) {
        const match = pattern.exec(key);
        if (!match) continue;
        let index = 1;
        value = template.replaceAll('{_}', () => {
          const part = match[index++];
          if (/^Proyek "|^"\{_\}" siap/.test(source)) return part;
          if (depth === 0 && /^(?:Langkah|Catatan rangkaian)/.test(source)) {
            return part.split(' | ').map(value => translate(value, 1)).join(' | ');
          }
          return Object.hasOwn(english, part) ? english[part] : part;
        });
        break;
      }
    }
    return value === undefined ? text : text.replace(text.trim(), () => value);
  }

  const ignored = 'script,style,code,pre,textarea,[contenteditable],#language-toggle,[data-user-copy]';
  function localizeText(node) {
    if (!node.parentElement || node.parentElement.closest(ignored)) return;
    const current = node.data;
    const entry = textMemory.get(node);
    const source = entry?.output === current ? entry.source : current;
    const output = translate(source);
    if (output !== current) node.data = output;
    if (source !== output || entry) textMemory.set(node, { source, output });
  }

  function localizeAttrs(node) {
    if (node.closest(ignored)) return;
    let memory = attrMemory.get(node);
    for (const attr of labels) {
      const current = node.getAttribute(attr);
      if (current === null) { memory?.delete(attr); continue; }
      const entry = memory?.get(attr);
      const source = entry?.output === current ? entry.source : current;
      const output = translate(source);
      if (output !== current) node.setAttribute(attr, output);
      if (source !== output || entry) {
        if (!memory) attrMemory.set(node, memory = new Map());
        memory.set(attr, { source, output });
      }
    }
  }

  function localize(root) {
    if (root.nodeType === Node.TEXT_NODE) { localizeText(root); return; }
    if (root.nodeType !== Node.ELEMENT_NODE || root.closest(ignored)) return;
    localizeAttrs(root);
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        return node.nodeType === Node.ELEMENT_NODE && node.matches(ignored)
          ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
      }
    });
    while (walker.nextNode()) {
      const node = walker.currentNode;
      if (node.nodeType === Node.TEXT_NODE) localizeText(node);
      else localizeAttrs(node);
    }
  }

  function apply() {
    const englishActive = locale === 'en';
    document.documentElement.lang = locale;
    document.title = englishActive ? 'LearningIOT | Learn IoT and simulate circuits' : 'LearningIOT | Belajar IoT dan simulasi rangkaian';
    meta.content = englishActive ? 'Learn IoT with visual lessons and interactive ESP32 and Arduino circuits. No hardware required.'
      : 'Pelajari IoT lewat panduan visual dan rangkaian interaktif ESP32 dan Arduino, tanpa perangkat fisik.';
    button.textContent = locale.toUpperCase();
    button.title = englishActive ? 'Switch to Bahasa Indonesia' : 'Ganti ke bahasa Inggris';
    button.setAttribute('aria-label', button.title);
    localize(document.body);
  }

  const observer = new MutationObserver(records => {
    for (const record of records) {
      if (record.type === 'childList') for (const node of record.addedNodes) localize(node);
      else if (record.type === 'attributes') localizeAttrs(record.target);
      else localizeText(record.target);
    }
  });
  apply();
  observer.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: labels });
  button.addEventListener('click', () => {
    locale = locale === 'en' ? 'id' : 'en';
    try { localStorage.setItem('learningiot-language', locale); } catch {}
    apply();
  });

  window.learningIotSearch = (text, query) => [text, translate(text)].some(value => value.toLowerCase().includes(query));
})();
