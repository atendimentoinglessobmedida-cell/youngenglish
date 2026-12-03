(() => {
  const scriptURL = new URL('minisearch-7.2.0.js', document.currentScript.src);
  let miniSearchModule;

  async function fuzzyMatches(entries, query, normalize) {
    if (!entries.length || query.length < 5) return [];
    try {
      miniSearchModule ??= import(scriptURL.href).catch(error => {
        miniSearchModule = undefined;
        throw error;
      });
      await miniSearchModule;
      const index = new window.MiniSearch({fields:['title','context','keywords']});
      index.addAll(entries.map((entry,id)=>({
        id,
        title:normalize([entry.title, entry.alternateTitle].filter(Boolean).join(' ')),
        context:normalize(entry.context),
        keywords:normalize(entry.keywords),
      })));
      return index.search(query,{boost:{title:5},combineWith:'AND',prefix:true,fuzzy:.2})
        .map(result=>entries[result.id]);
    } catch {
      return [];
    }
  }

  function mount(header, lessonCatalog, {levels = []} = {}) {
    if (!header) return;

    const normalize = value => String(value ?? '').normalize('NFD')
      .replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
    const search = document.createElement('details');
    search.className = 'ism-lesson-search';
    search.innerHTML = '<summary>Buscar lições</summary><form role="search" aria-label="Buscar lições"><label for="ism-lesson-query">Título, tema ou expressão</label><div><input id="ism-lesson-query" type="search" placeholder="Digite em português ou inglês" required><button type="submit">Buscar</button></div></form><p role="status"></p><ul aria-label="Lições encontradas"></ul>';
    header.after(search);
    const form = search.querySelector('form');
    const input = search.querySelector('input');
    const status = search.querySelector('[role="status"]');
    const list = search.querySelector('ul');
    const level = document.createElement('select');
    if (levels.length) {
      const label = document.createElement('label');
      label.textContent = 'Nível';
      level.id = 'ism-lesson-level';
      label.htmlFor = level.id;
      level.add(new Option('Todos os níveis', ''));
      for (const name of levels) level.add(new Option(name, name));
      
      form.prepend(label, level);
      input.required = false;
      level.addEventListener('change', () => form.requestSubmit());
    }
    let searchVersion = 0;

    search.addEventListener('toggle', () => { if (search.open) input.focus(); });
    input.addEventListener('input', () => {
      searchVersion++;
      list.replaceChildren();
      status.textContent = '';
    });
    form.addEventListener('submit', async event => {
      event.preventDefault();
      const version = ++searchVersion;
      const query = normalize(input.value);
      list.replaceChildren();
      if ((query.length > 0 && query.length < 2) || (!query && !level.value)) {
        status.textContent = 'Digite pelo menos duas letras.';
        return;
      }
      status.textContent = 'Buscando lições…';
      try {
        const { entries, incomplete } = await lessonCatalog({level: level.value});
        if (version !== searchVersion) return;
        const words = query.split(' ');
        const accessible = entries.filter(entry => entry.accessible === true &&
          new URL(entry.href, location.href).origin === location.origin);
        const exactMatches = accessible.flatMap(entry => {
          const title = normalize([entry.title, entry.alternateTitle].filter(Boolean).join(' '));
          const haystack = normalize([title, entry.context, entry.keywords].filter(Boolean).join(' '));
          if (!words.every(word => haystack.includes(word))) return [];
          const score = normalize(entry.title) === query ? 3 : title.includes(query) ? 2 : words.every(word => title.includes(word)) ? 1 : 0;
          return [{ entry, score }];
        }).sort((left, right) => right.score - left.score).map(match => match.entry);
        const matches = exactMatches.length ? exactMatches : await fuzzyMatches(accessible, query, normalize);
        if (version !== searchVersion) return;
        const visible = matches.slice(0, 40);
        for (const entry of visible) {
          const item = document.createElement('li');
          const link = document.createElement('a');
          link.href = entry.href;
          link.textContent = entry.title;
          link.addEventListener('click', () => { search.open = false; });
          if (entry.context) {
            const context = document.createElement('small');
            context.textContent = entry.context;
            link.append(context);
          }
          item.append(link);
          if (entry.actions?.length) {
            const actions = document.createElement('div');
            actions.className = 'ism-lesson-actions';
            for (const action of entry.actions) {
              const shortcut = document.createElement('a');
              shortcut.href = action.href;
              shortcut.textContent = action.label;
              shortcut.setAttribute('aria-label', action.label + ' · ' + entry.title);
              shortcut.addEventListener('click', () => { search.open = false; });
              actions.append(shortcut);
            }
            item.append(actions);
          }
          list.append(item);
        }
        const message = matches.length > 40
          ? `Mostrando 40 de ${matches.length} lições. Refine a busca para ver outras.`
          : matches.length ? `${matches.length} ${matches.length === 1 ? 'lição encontrada' : 'lições encontradas'}.`
            : 'Nenhuma lição encontrada.';
        status.textContent = incomplete ? message + ' Alguns módulos estão indisponíveis. Tente novamente.' : message;
      } catch {
        if (version === searchVersion) status.textContent = 'Não foi possível carregar as lições. Tente novamente.';
      }
    });

  }
  window.ISMLessonSearch = { mount };
})();
