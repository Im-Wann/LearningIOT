(() => {
  const status = document.getElementById('community-status');
  const more = document.getElementById('community-more');
  const list = document.getElementById('community-list');
  let openProject;
  let next = null;
  let loaded = false;
  let loading = false;

  const projectUrl = id => `/?project=${encodeURIComponent(id)}`;
  const errorMessage = error => ({
    invalid: 'Data proyek tidak valid. Periksa username dan rangkaiannya.',
    size: 'Proyek terlalu besar untuk dipublikasikan.',
    missing: 'Proyek publik ini tidak ditemukan.',
    limit: 'Batas publikasi harian tercapai. Coba lagi besok.'
  })[error] || 'Koleksi komunitas belum dapat diakses. Coba lagi nanti.';

  async function get(query = '') {
    const response = await fetch('/api/community' + query, { signal: AbortSignal.timeout(9000) });
    const data = await response.json();
    if (!response.ok) throw new Error(errorMessage(data.error));
    return data;
  }

  function addCard(project, prepend = false) {
    const card = document.createElement('article');
    card.className = 'saved-card';
    card.dataset.projectId = project.id;
    const heading = document.createElement('h4');
    heading.dataset.userCopy = '';
    heading.textContent = project.title;
    const meta = document.createElement('p');
    meta.className = 'saved-meta';
    const author = document.createElement('span');
    author.dataset.userCopy = '';
    author.textContent = project.author;
    meta.append(author, ` · ${project.board} · ${project.part_count} komponen, ${project.wire_count} kabel`);
    const notes = document.createElement('p');
    notes.className = 'saved-notes';
    notes.dataset.userCopy = '';
    notes.textContent = project.notes;
    notes.hidden = !project.notes;
    const link = document.createElement('a');
    link.className = 'control-btn';
    link.href = projectUrl(project.id);
    link.textContent = 'Buka salinan';
    link.addEventListener('click', async event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      await open(project.id, status);
    });
    card.append(heading, meta, notes, link);
    if (prepend) list.prepend(card);
    else list.append(card);
  }

  async function open(id, message) {
    message.hidden = false;
    message.textContent = 'Memuat proyek…';
    try {
      const project = await get(`?id=${encodeURIComponent(id)}`);
      openProject(project);
      message.textContent = '';
      if (message !== status) message.hidden = true;
    } catch (error) {
      message.textContent = error.message === errorMessage('missing') ? error.message : errorMessage();
    }
  }

  async function load({ append = false, refresh = false } = {}) {
    if (loading || (loaded && !append && !refresh)) return;
    loading = true;
    more.hidden = true;
    status.textContent = 'Memuat proyek komunitas…';
    try {
      const data = await get(append && next ? `?cursor=${next}` : '');
      if (!append) list.replaceChildren();
      for (const project of data.projects) addCard(project);
      next = data.next;
      loaded = true;
      status.textContent = list.childElementCount ? '' : 'Belum ada proyek publik. Publikasikan rangkaian pertama dari simulator.';
      more.hidden = !next;
      more.textContent = 'Muat lebih banyak';
    } catch {
      status.textContent = errorMessage();
      more.textContent = 'Coba lagi';
      more.hidden = false;
      loaded = false;
    } finally {
      loading = false;
    }
  }

  more.addEventListener('click', () => load({ append: loaded && next !== null }));

  window.LearningCommunity = {
    init(callback) { openProject = callback; },
    load,
    errorMessage,
    openLinked() {
      const id = new URLSearchParams(location.search).get('project');
      if (id) open(id, document.getElementById('global-status'));
    },
    async published(project) {
      await load({ refresh: true });
      if (!Array.from(list.children).some(card => Number(card.dataset.projectId) === project.id)) addCard(project, true);
      const link = document.createElement('a');
      link.href = projectUrl(project.id);
      link.textContent = 'Tautan proyek';
      status.replaceChildren('Proyek dipublikasikan. ', link);
      status.tabIndex = -1;
      status.focus();
    }
  };
})();
