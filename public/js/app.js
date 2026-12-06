// Pengendali utama BelajarIOT: navigasi 4 tab, mode terang/gelap, kamus komponen, dan koleksi proyek.

(function () {
  let components = [];
  let selectedCompId = null;
  let savedProjects = [];
  let savedFilterBoard = 'ALL';
  let lastModalTrigger = null;

  const savedKey = 'learningiot-projects-v1';
  async function localProjects(url, { method = 'GET', body } = {}) {
    const projects = JSON.parse(localStorage.getItem(savedKey) || '[]');
    if (method === 'GET') return Response.json({ projects });
    if (method === 'DELETE') {
      const id = decodeURIComponent(url.split('/').pop());
      localStorage.setItem(savedKey, JSON.stringify(projects.filter(project => project.id !== id)));
      return Response.json({ ok: true });
    }
    const project = JSON.parse(body);
    project.author ||= 'Pemula IoT';
    project.id = crypto.randomUUID();
    project.saved_at = new Date().toISOString();
    localStorage.setItem(savedKey, JSON.stringify([project, ...projects]));
    return Response.json(project, { status: 201 });
  }

  function escapeHtml(text) {
    return String(text)
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;');
  }

  function switchView(viewName, loadCommunity = true) {
    const views = ['materi', 'simulator', 'komponen', 'koleksi'];
    views.forEach((v) => {
      const sec = document.getElementById(`view-${v}`);
      if (sec) {
        sec.hidden = v !== viewName;
      }
    });
    document.body.classList.toggle('is-deck-view', viewName === 'materi');
    document.body.classList.toggle('is-sim-view', viewName === 'simulator');
    document.querySelectorAll('.nav-tab').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.view === viewName));
    });
    if (viewName !== 'simulator' && window.BelajarWorkbench) {
      window.BelajarWorkbench.stopPlayback();
    }
    if (viewName === 'koleksi') {
      refreshSavedProjects();
      if (loadCommunity) window.LearningCommunity.load();
    }
  }

  function renderBoardGallery() {
    const host = document.getElementById('board-gallery-grid');
    if (!host || !window.WokwiParts) {
      return;
    }
    host.innerHTML = window.WokwiParts.BOARD_CATALOG.map((b) => `
      <article class="board-card">
        <div class="board-card-visual">
          ${window.WokwiParts.renderBoardPreviewSvg(b.id)}
        </div>
        <div class="board-card-body">
          <div class="board-card-head">
            <h3>${escapeHtml(b.name)}</h3>
            <span class="board-tag">${escapeHtml(b.tag)}</span>
          </div>
          <p class="muted-text">${escapeHtml(b.summary)}</p>
          <button type="button" class="control-btn" data-open-board="${escapeHtml(b.id)}">
            Pakai ${escapeHtml(b.name)}
          </button>
        </div>
      </article>
    `).join('');

    host.querySelectorAll('[data-open-board]').forEach((btn) => {
      btn.addEventListener('click', () => {
        switchView('simulator');
        window.BelajarWorkbench.selectProject('blank');
        window.BelajarWorkbench.setBoard(btn.dataset.openBoard);
      });
    });
  }

  function formatDate(iso) {
    if (!iso) {
      return '';
    }
    try {
      const d = new Date(iso);
      return d.toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' });
    } catch (_e) {
      return iso;
    }
  }

  function renderSavedProjects() {
    const listEl = document.getElementById('saved-projects-list');
    const countEl = document.getElementById('saved-count-label');
    if (!listEl || !countEl) {
      return;
    }

    const filtered = savedFilterBoard === 'ALL'
      ? savedProjects
      : savedProjects.filter((p) => p.board === savedFilterBoard);

    countEl.textContent = `${filtered.length} proyek tersimpan`;

    if (filtered.length === 0) {
      listEl.innerHTML = `
        <div class="empty-collection">
          <p><strong>Belum ada proyek di koleksi${savedFilterBoard === 'ALL' ? '' : ` untuk papan ${escapeHtml(savedFilterBoard)}`}.</strong></p>
          <p class="muted-text">Simpan draft pribadi di simulator untuk membukanya lagi dari browser ini.</p>
          <button type="button" class="control-btn primary-btn" id="btn-empty-go-sim">Mulai Rakit di Simulator</button>
        </div>
      `;
      const goBtn = document.getElementById('btn-empty-go-sim');
      if (goBtn) {
        goBtn.addEventListener('click', () => switchView('simulator'));
      }
      return;
    }

    listEl.innerHTML = filtered.map((p) => `
      <article class="saved-card">
        <div class="saved-card-head">
          <div>
            <h4 data-user-copy>${escapeHtml(p.title)}</h4>
            <p class="saved-meta">Papan: <strong>${escapeHtml(p.board)}</strong> | Pembuat: <span data-user-copy>${escapeHtml(p.author)}</span> | ${escapeHtml(formatDate(p.saved_at))}</p>
          </div>
          <span class="board-tag">${(p.parts || []).length} komponen, ${(p.wires || []).length} kabel</span>
        </div>
        ${p.notes ? `<p class="saved-notes" data-user-copy>${escapeHtml(p.notes)}</p>` : ''}
        <div class="saved-card-actions">
          <button type="button" class="control-btn primary-btn" data-load-saved="${escapeHtml(p.id)}">Buka di Simulator</button>
          <button type="button" class="control-btn" data-delete-saved="${escapeHtml(p.id)}">Hapus</button>
        </div>
      </article>
    `).join('');

    listEl.querySelectorAll('[data-load-saved]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const found = savedProjects.find((item) => item.id === btn.dataset.loadSaved);
        if (found) {
          switchView('simulator');
          window.BelajarWorkbench.loadSavedProject(found);
        }
      });
    });

    listEl.querySelectorAll('[data-delete-saved]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const id = btn.dataset.deleteSaved;
        try {
          const resp = await localProjects(`/api/saved-projects/${encodeURIComponent(id)}`, { method: 'DELETE' });
          if (resp.ok) {
            await refreshSavedProjects();
          }
        } catch (_e) {
          // Biarkan daftar terakhir jika koneksi putus.
        }
      });
    });
  }

  async function refreshSavedProjects() {
    try {
      const resp = await localProjects('/api/saved-projects');
      if (!resp.ok) {
        return;
      }
      const data = await resp.json();
      savedProjects = data.projects || [];
      renderSavedProjects();
    } catch (_e) {
      // Abaikan jika server sedang restart.
    }
  }

  function setupSaveModal() {
    const modal = document.getElementById('save-modal');
    const openBtn = document.getElementById('btn-open-save-modal');
    const closeBtn = document.getElementById('btn-cancel-save');
    const form = document.getElementById('save-project-form');
    const errEl = document.getElementById('save-modal-error');
    const titleInput = document.getElementById('save-title');
    const authorInput = document.getElementById('save-author');
    const notesInput = document.getElementById('save-notes');
    const boardSummary = document.getElementById('save-board-summary');

    function closeModal() {
      modal.hidden = true;
      errEl.hidden = true;
      if (lastModalTrigger) {
        lastModalTrigger.focus();
      }
    }

    openBtn.addEventListener('click', () => {
      lastModalTrigger = openBtn;
      const snap = window.BelajarWorkbench.getSnapshot();
      boardSummary.textContent = `Papan: ${snap.board} (${snap.parts.length} komponen, ${snap.wires.length} kabel)`;
      errEl.hidden = true;
      modal.hidden = false;
      titleInput.focus();
    });

    closeBtn.addEventListener('click', closeModal);

    modal.addEventListener('click', (ev) => {
      if (ev.target === modal) {
        closeModal();
      }
    });

    document.addEventListener('keydown', (ev) => {
      if (ev.key === 'Escape' && !modal.hidden) {
        closeModal();
      }
    });

    form.addEventListener('submit', async (ev) => {
      ev.preventDefault();
      errEl.hidden = true;
      const title = titleInput.value.trim();
      if (!title) {
        errEl.textContent = 'Isi nama proyek terlebih dahulu sebelum menyimpan.';
        errEl.hidden = false;
        titleInput.focus();
        return;
      }
      const snap = window.BelajarWorkbench.getSnapshot();
      const author = authorInput.value.trim();
      const publish = ev.submitter?.value === 'publish';
      if (publish && !/^[\p{L}\p{N}][\p{L}\p{N}_.-]{1,31}$/u.test(author)) {
        errEl.textContent = 'Username harus 2–32 karakter, hanya huruf, angka, titik, garis bawah, atau tanda hubung.';
        errEl.hidden = false;
        authorInput.focus();
        return;
      }
      const buttons = Array.from(form.querySelectorAll('[type=submit]'));
      buttons.forEach(button => { button.disabled = true; });
      try {
        const resp = await (publish ? fetch : localProjects)(publish ? '/api/community' : '/api/saved-projects', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ...snap,
            title,
            author,
            notes: notesInput.value.trim()
          })
        });
        const data = await resp.json();
        if (!resp.ok) {
          errEl.textContent = publish ? window.LearningCommunity.errorMessage(data.error) : 'Gagal menyimpan proyek di browser.';
          errEl.hidden = false;
          return;
        }
        titleInput.value = '';
        notesInput.value = '';
        closeModal();
        if (publish) {
          switchView('koleksi', false);
          window.LearningCommunity.published(data);
          return;
        }
        await refreshSavedProjects();
        document.getElementById('step-explainer-text').textContent =
          `Proyek "${data.title}" tersimpan di browser (${data.board}). Buka tab 4. Koleksi Proyek untuk melihatnya.`;
      } catch (err) {
        errEl.textContent = publish ? window.LearningCommunity.errorMessage() : `Gagal menyimpan proyek di browser: ${err.message}`;
        errEl.hidden = false;
      } finally {
        buttons.forEach(button => { button.disabled = false; });
      }
    });

    const filterHost = document.getElementById('saved-filter-host');
    if (filterHost && window.WokwiParts && window.MoraUI) {
      const opts = [{ value: 'ALL', label: 'Semua Papan', meta: '' }].concat(
        window.WokwiParts.BOARD_CATALOG.map((b) => ({ value: b.id, label: b.name, meta: b.tag }))
      );
      window.MoraUI.createSelect(filterHost, {
        id: 'saved-board-filter',
        ariaLabel: 'Saring berdasarkan papan',
        options: opts,
        value: 'ALL',
        onChange: (val) => {
          savedFilterBoard = val;
          renderSavedProjects();
        }
      });
    }
  }

  function renderCatalog() {
    const listEl = document.getElementById('component-list');
    const detailEl = document.getElementById('component-detail');
    if (!components.length) {
      listEl.innerHTML = '<p class="muted-text">Daftar komponen belum tersedia.</p>';
      return;
    }

    if (!selectedCompId) {
      selectedCompId = components[0].id;
    }

    listEl.innerHTML = components.map((c) => `
      <button type="button" class="catalog-item-btn" role="option" data-comp-id="${escapeHtml(c.id)}" aria-selected="${c.id === selectedCompId}">
        <span>${escapeHtml(c.name)}</span>
        <span class="catalog-cat">${escapeHtml(c.category)}</span>
      </button>
    `).join('');

    listEl.querySelectorAll('.catalog-item-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedCompId = btn.dataset.compId;
        renderCatalog();
      });
    });

    const active = components.find((c) => c.id === selectedCompId) || components[0];
    detailEl.innerHTML = `
      <div class="dual-photo-showcase">
        <figure class="detail-photo">
          <img src="${escapeHtml(active.image_ai)}" width="480" height="360" alt="${escapeHtml(active.image_ai_label)} ${escapeHtml(active.name)}">
          <figcaption>${escapeHtml(active.image_ai_label)}</figcaption>
        </figure>
        <figure class="detail-photo">
          <img src="${escapeHtml(active.image)}" width="480" height="360" alt="Foto asli ${escapeHtml(active.name)} dari Wikimedia Commons">
          <figcaption>Foto Asli (Wikimedia Commons)</figcaption>
        </figure>
      </div>
      <div>
        <p class="chapter-kicker"><span class="pin-rule" aria-hidden="true"></span>${escapeHtml(active.category)}</p>
        <h3 class="slide-title">${escapeHtml(active.name)}</h3>
        <p class="slide-subtitle">${escapeHtml(active.simple_role)}</p>
        <dl class="detail-specs">
          <div>
            <dt>Analogi Sederhana</dt>
            <dd>${escapeHtml(active.analogy)}</dd>
          </div>
          <div>
            <dt>Mengenal Pin / Kaki</dt>
            <dd>${escapeHtml(active.pins_summary)}</dd>
          </div>
          <div>
            <dt>Tegangan Kerja</dt>
            <dd>${escapeHtml(active.voltage)}</dd>
          </div>
          <div>
            <dt>Sumber Visual</dt>
            <dd>${escapeHtml(active.credit)}</dd>
          </div>
        </dl>
      </div>
    `;
  }

  function setupThemeAndMotion() {
    const root = document.documentElement;
    const themeBtn = document.getElementById('theme-toggle');
    const savedTheme = localStorage.getItem('belajariot-theme');
    if (savedTheme === 'dark' || savedTheme === 'light') {
      root.setAttribute('data-theme', savedTheme);
    }

    function syncThemeLabel() {
      const isDark = root.getAttribute('data-theme') === 'dark';
      themeBtn.setAttribute('aria-pressed', String(isDark));
      themeBtn.textContent = isDark ? 'Terang' : 'Gelap';
    }
    syncThemeLabel();

    themeBtn.addEventListener('click', () => {
      const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      localStorage.setItem('belajariot-theme', next);
      syncThemeLabel();
    });

    const motionBtn = document.getElementById('motion-toggle');
    motionBtn.addEventListener('click', () => {
      const paused = document.body.classList.toggle('motion-paused');
      motionBtn.setAttribute('aria-pressed', String(paused));
      motionBtn.textContent = paused ? 'Lanjut' : 'Jeda';
    });
  }

  async function bootstrap() {
    setupThemeAndMotion();
    document.body.classList.add('is-deck-view');

    document.querySelectorAll('.nav-tab').forEach((btn) => {
      btn.addEventListener('click', () => switchView(btn.dataset.view));
    });
    document.querySelectorAll('[data-nav-view]').forEach((link) => {
      link.addEventListener('click', (ev) => {
        ev.preventDefault();
        switchView(link.dataset.navView);
      });
    });

    renderBoardGallery();
    setupSaveModal();
    window.LearningCommunity.init(project => {
      switchView('simulator');
      window.BelajarWorkbench.loadSavedProject(project);
    });

    const statusBanner = document.getElementById('global-status');

    try {
      const [healthRes, slidesRes, compRes, projRes, savedRes] = await Promise.all([
        fetch('/api/health'),
        fetch('/api/slides'),
        fetch('/api/components'),
        fetch('/api/projects'),
        localProjects('/api/saved-projects').catch(() => Response.json({ projects: [] }))
      ]);

      if (!healthRes.ok || !slidesRes.ok || !compRes.ok || !projRes.ok) {
        throw new Error('Salah satu endpoint server Mora mengembalikan status gagal.');
      }

      const health = await healthRes.json();
      const slideDeck = await slidesRes.json();
      const compCatalog = await compRes.json();
      const projectList = await projRes.json();
      const savedData = savedRes.ok ? await savedRes.json() : { projects: [] };

      document.getElementById('engine-status').textContent = health.runtime || 'Mora Server';
      components = compCatalog.items || [];
      savedProjects = savedData.projects || [];
      renderCatalog();
      renderSavedProjects();

      window.BelajarWorkbench.init(projectList.projects || []);
      window.BelajarDeck.init(slideDeck.slides || [], (projectId) => {
        switchView('simulator');
        window.BelajarWorkbench.selectProject(projectId);
      });
      window.LearningCommunity.openLinked();
    } catch (err) {
      statusBanner.hidden = false;
      statusBanner.className = 'status-banner alert-error';
      statusBanner.textContent = 'Gagal memuat materi. Coba muat ulang halaman.';
      document.getElementById('slides-loading').innerHTML =
        '<p>Materi tidak dapat dimuat karena server Mora belum merespons.</p>';
    }
  }

  document.addEventListener('DOMContentLoaded', bootstrap);
})();
