// Komponen kontrol kustom bergaya Mora UI (dropdown aksesibel + slider terukur) menggantikan kontrol bawaan browser.

window.MoraUI = (function () {
  const openInstances = new Set();

  function escapeHtml(text) {
    return String(text)
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;');
  }

  function closeAllExcept(keep) {
    openInstances.forEach((inst) => {
      if (inst !== keep) {
        inst.close(false);
      }
    });
  }

  document.addEventListener('pointerdown', (ev) => {
    openInstances.forEach((inst) => {
      if (!inst.root.contains(ev.target)) {
        inst.close(false);
      }
    });
  });

  function createSelect(mountEl, config) {
    let options = config.options || [];
    let currentValue = config.value ?? (options[0] ? options[0].value : '');
    let isOpen = false;
    const onChange = config.onChange || (() => {});

    const root = document.createElement('div');
    root.className = 'mora-select';
    root.dataset.selectId = config.id || '';

    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'mora-select-trigger';
    trigger.id = config.id || '';
    trigger.setAttribute('aria-haspopup', 'listbox');
    trigger.setAttribute('aria-expanded', 'false');
    if (config.ariaLabel) {
      trigger.setAttribute('aria-label', config.ariaLabel);
    }

    const menu = document.createElement('div');
    menu.className = 'mora-select-menu';
    menu.setAttribute('role', 'listbox');
    menu.hidden = true;

    root.appendChild(trigger);
    root.appendChild(menu);
    mountEl.innerHTML = '';
    mountEl.appendChild(root);

    function selectedOption() {
      return options.find((o) => o.value === currentValue) || options[0] || { value: '', label: '-' };
    }

    function renderTrigger() {
      const sel = selectedOption();
      trigger.innerHTML = `
        <span class="mora-select-value">${escapeHtml(sel.label)}</span>
        <svg class="mora-select-chevron" width="14" height="14" viewBox="0 0 16 16" aria-hidden="true">
          <path d="M4 6 L8 10 L12 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      `;
    }

    function renderMenu() {
      menu.innerHTML = options.map((opt) => {
        const active = opt.value === currentValue;
        const meta = opt.meta ? `<span class="mora-option-meta">${escapeHtml(opt.meta)}</span>` : '';
        return `
          <button type="button" class="mora-select-option" role="option" data-value="${escapeHtml(opt.value)}" aria-selected="${active}">
            <span class="mora-option-main">
              <span class="mora-option-dot" aria-hidden="true"></span>
              <span>${escapeHtml(opt.label)}</span>
            </span>
            ${meta}
          </button>
        `;
      }).join('');

      menu.querySelectorAll('.mora-select-option').forEach((btn) => {
        btn.addEventListener('click', () => {
          const val = btn.dataset.value;
          const changed = val !== currentValue;
          currentValue = val;
          renderTrigger();
          renderMenu();
          close(true);
          if (changed) {
            onChange(currentValue);
          }
        });

        btn.addEventListener('keydown', (ev) => {
          const items = Array.from(menu.querySelectorAll('.mora-select-option'));
          const idx = items.indexOf(btn);
          if (ev.key === 'ArrowDown') {
            ev.preventDefault();
            items[(idx + 1) % items.length].focus();
          } else if (ev.key === 'ArrowUp') {
            ev.preventDefault();
            items[(idx - 1 + items.length) % items.length].focus();
          } else if (ev.key === 'Escape') {
            ev.preventDefault();
            close(true);
          }
        });
      });
    }

    function open() {
      closeAllExcept(api);
      isOpen = true;
      root.classList.add('is-open');
      menu.hidden = false;
      trigger.setAttribute('aria-expanded', 'true');
      openInstances.add(api);
      const activeBtn = menu.querySelector('[aria-selected="true"]') || menu.querySelector('.mora-select-option');
      if (activeBtn) {
        activeBtn.focus();
      }
    }

    function close(restoreFocus) {
      if (!isOpen) {
        return;
      }
      isOpen = false;
      root.classList.remove('is-open');
      menu.hidden = true;
      trigger.setAttribute('aria-expanded', 'false');
      openInstances.delete(api);
      if (restoreFocus) {
        trigger.focus();
      }
    }

    trigger.addEventListener('click', () => {
      if (isOpen) {
        close(false);
      } else {
        open();
      }
    });

    trigger.addEventListener('keydown', (ev) => {
      if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp' || ev.key === 'Enter' || ev.key === ' ') {
        ev.preventDefault();
        open();
      } else if (ev.key === 'Escape') {
        close(false);
      }
    });

    const api = {
      root,
      open,
      close,
      getValue: () => currentValue,
      setValue: (val) => {
        currentValue = val;
        renderTrigger();
        renderMenu();
      },
      setOptions: (nextOpts, nextVal) => {
        options = nextOpts || [];
        if (nextVal !== undefined) {
          currentValue = nextVal;
        } else if (!options.some((o) => o.value === currentValue) && options[0]) {
          currentValue = options[0].value;
        }
        renderTrigger();
        renderMenu();
      }
    };

    renderTrigger();
    renderMenu();
    return api;
  }

  function syncRangeTrack(inputEl) {
    const min = Number(inputEl.min || 0);
    const max = Number(inputEl.max || 100);
    const val = Number(inputEl.value || 0);
    const pct = max > min ? ((val - min) / (max - min)) * 100 : 0;
    inputEl.style.setProperty('--pct', `${pct}%`);
  }

  function bindRanges(scope) {
    (scope || document).querySelectorAll('input[type="range"].mora-range').forEach((el) => {
      syncRangeTrack(el);
      el.addEventListener('input', () => syncRangeTrack(el));
    });
  }

  return { createSelect, bindRanges, syncRangeTrack };
})();
