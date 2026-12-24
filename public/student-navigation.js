(() => {
  const nav = document.querySelector('header nav.student-nav');
  document.querySelector('main').insertAdjacentHTML('afterbegin', `<section class="student-cover" id="student-cover" data-course="young" lang="pt-BR" translate="no" hidden>
  <h1 tabindex="-1">Próxima aula</h1>
  <article class="student-next">
    <h2 lang="en" id="student-lesson-name"></h2>
    <button class="primary" type="button" id="student-lesson-action">Começar primeira aula</button>
  </article>
  <button class="secondary" type="button" id="student-levels">Ver todos os níveis</button>
</section>`);
  nav.insertAdjacentHTML('beforeend', `<button data-student-nav class="nav student-toggle" id="student-study" type="button" lang="pt-BR" translate="no">Estudar</button>
<details data-student-nav class="nav-group" id="student-practice" lang="pt-BR" translate="no">
  <summary class="student-toggle">Praticar</summary>
  <div class="student-menu-panel">
    <div class="nav-group student-menu-grid">
      <button class="nav" type="button" data-stage="3">Gramática</button>
      <button class="nav" type="button" data-stage="2">Áudio</button>
      <button class="nav" type="button" id="student-games">Jogos</button>
    </div>
    <details><summary>Mais atividades</summary><div class="nav-group student-menu-grid" id="student-practice-links"></div></details>
    <div id="student-missions"></div>
  </div>
</details>
<details data-student-nav class="nav-group" id="student-more" lang="pt-BR" translate="no">
  <summary class="student-toggle">Mais</summary>
  <div class="student-menu-panel"><div class="nav-group student-menu-grid" id="student-more-links"></div><details id="student-progress-settings"><summary>Salvar ou transferir progresso</summary></details></div>
</details>
<div data-student-nav id="student-secondary" hidden></div>`);
  const cover = document.getElementById('student-cover');
  const practice = document.getElementById('student-practice');
  const more = document.getElementById('student-more');
  const easy = cover.dataset.course === 'easy';
  const missions = document.getElementById('ism-missions');
  const workspace = document.querySelector('.workspace');
  const onHomeRoute = () => /\/(?:index\.html)?$/.test(location.pathname) &&
    ['', '#inicio'].includes(location.hash);
  let home = onHomeRoute();
  let recentLesson;

  const practicePages = new Set(['speaking-coach.html', 'listening-lab.html', 'conversation-lab.html', 'podcasts.html', 'debate.html', 'student-start.html']);
  const linkLabels = new Map([
    ['conversation-lab.html', 'Conversação'],
    ['podcasts.html', 'Miniaulas em áudio'],
    ['debate.html', 'Conversação e debate'],
    ['speaking-coach.html', 'Treinar fala'],
    ['listening-lab.html', 'Treinar escuta'],
  ]);
  const practiceLinks = document.getElementById('student-practice-links');
  const moreLinks = document.getElementById('student-more-links');
  const levels = document.getElementById('levels');
  const games = document.getElementById('games');
  const lessonName = document.getElementById('student-lesson-name');
  const lessonAction = document.getElementById('student-lesson-action');

  function collectLinks() {
    for (const node of [...nav.children]) {
      if (node.hasAttribute('data-student-nav')) continue;
      const controls = node.matches('details') ? [...node.querySelectorAll('a,button')] : [node];
      for (const control of controls) {
        if (!control.matches('a,button')) continue;
        const href = control.getAttribute('href');
        if (linkLabels.has(href)) control.textContent = linkLabels.get(href);
        if (control.id === 'practice') control.textContent = 'Biblioteca de prática';
        if (control.getAttribute('aria-controls') === 'ism-review-page') control.textContent = 'Revisão';
        if (control === levels || control.id === 'learn' || control === games) {
          document.getElementById('student-secondary').append(control);
        } else if (control.id === 'practice' || control.getAttribute('aria-controls') === 'ism-review-page' ||
                   control.hasAttribute('data-debate-entry') || practicePages.has(href)) {
          practiceLinks.append(control);
        } else {
          if (control.id === 'young-account-open') control.textContent = 'Área dos responsáveis';
          moreLinks.append(control);
        }
      }
      if (node.matches('details') && !node.querySelector('a,button')) node.remove();
    }
  }

  function targetLesson() {
    if (!easy && typeof resumeLesson !== 'undefined' && resumeLesson) {
      const index = lessons.findIndex(lesson => lesson.id === resumeLesson.id && accessible(lesson));
      if (index >= 0 && !done.has(lessons[index].id)) {
        return { index, stage: Math.min(5, Math.max(0, resumeLesson.step || 0)), continuing: true };
      }
    }
    if (easy) {
      if (recentLesson && !lessons[recentLesson.index]._locked && !done.has(lessons[recentLesson.index].id)) {
        return { ...recentLesson, continuing: true };
      }
      const index = lessons.findIndex(lesson => !lesson._locked && !done.has(lesson.id) && drafts[lesson.id]?.trim());
      if (index >= 0) return { index, stage: 5, continuing: true };
    }
    const available = lessons.findIndex(lesson =>
      (easy ? !lesson._locked : !lesson.premium && accessible(lesson)) && !done.has(lesson.id));
    return { index: Math.max(0, available), stage: 0, continuing: done.size > 0 };
  }

  function updateCover() {
    document.body.classList.toggle('student-home', home);
    cover.hidden = !home;
    if (!home) return;
    const target = targetLesson();
    lessonName.textContent = lessons[target.index].t;
    lessonAction.textContent = target.continuing ? 'Continuar aula' : 'Começar primeira aula';
  }

  function showContent() {
    home = false;
    updateCover();
  }

  function showHome() {
    stopAudio();
    practice.open = more.open = false;
    if (!onHomeRoute()) history.pushState(null, '', 'index.html#inicio');
    home = true;
    updateCover();
    cover.querySelector('h1').focus();
  }

  function openStage(index, stage) {
    showContent();
    practice.open = false;
    if (easy) {
      const hash = '#lesson/' + index + '/' + stage;
      if (location.hash !== hash) location.hash = hash;
      else render();
    } else {
      openLesson(index);
      if (stage) {
        step = stage;
        render();
      }
    }
    requestAnimationFrame(() => {
      const destination = workspace.querySelector('#lessonbody h3, #surface h2');
      if (!destination) return;
      destination.tabIndex = -1;
      destination.focus();
    });
  }

  document.getElementById('student-study').addEventListener('click', showHome);
  document.querySelector('header .brand').onclick = (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    showHome();
  };
  lessonAction.addEventListener('click', () => {
    const target = targetLesson();
    openStage(target.index, target.stage);
  });
  document.getElementById('student-levels').addEventListener('click', () => {
    showContent();
    levels.click();
    const title = workspace.querySelector('#surface h2');
    if (title) {
      title.tabIndex = -1;
      title.focus();
    }
  });
  for (const action of practice.querySelectorAll('[data-stage]')) {
    action.addEventListener('click', () => {
      const selected = view === 'learn' ? current : targetLesson().index;
      openStage(selected, Number(action.dataset.stage));
    });
  }
  document.getElementById('student-games').addEventListener('click', () => games.click());

  for (const menu of [practice, more]) {
    const summary = menu.querySelector('summary');
    menu.addEventListener('toggle', () => {
      if (menu.open) (menu === practice ? more : practice).open = false;
    });
    menu.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape' || !menu.open) return;
      event.preventDefault();
      menu.open = false;
      summary.focus({ preventScroll: true });
    });
    menu.addEventListener('click', (event) => {
      const control = event.target.closest('a,button');
      if (!control || control.hasAttribute('data-stage') || control.closest('#student-missions, #student-progress')) return;
      if (control.matches('button') && !['language-support', 'install-app', 'young-account-open'].includes(control.id)) showContent();
      menu.open = false;
      if (menu.contains(document.activeElement)) summary.focus({ preventScroll: true });
    });
  }

  const previousRender = render;
  render = function () {
    previousRender();
    if (!easy && view === 'learn') {
      const [lessonId] = location.hash.slice(1).split('/');
      if (lessonId === lessons[current]?.id) {
        const hash = '#' + lessonId + (step ? '/' + step : '');
        if (location.hash !== hash) history.replaceState(history.state, '', hash);
      }
    }
    if (easy && view === 'learn' && !lessons[current]._locked) recentLesson = { index: current, stage: step };
    updateCover();
  };
  window.addEventListener('hashchange', () => { home = onHomeRoute(); updateCover(); });
  window.addEventListener('popstate', () => { home = onHomeRoute(); updateCover(); });
  if (missions) document.getElementById('student-missions').append(missions);

  const progressSettings = document.getElementById('student-progress-settings');
  const progress = document.getElementById('student-progress');
  if (progressSettings && progress) progressSettings.append(progress);

  collectLinks();
  new MutationObserver(collectLinks).observe(nav, { childList: true });
  updateCover();
})();
