/*! Lucide 1.86.0 · aviso de licença
ISC License

Copyright (c) 2026 Lucide Icons and Contributors

Permission to use, copy, modify, and/or distribute this software for any
purpose with or without fee is hereby granted, provided that the above
copyright notice and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES
WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF
MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR
ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES
WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN
ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF
OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.

---

The following Lucide icons are derived from the Feather project:

airplay, alert-circle, alert-octagon, alert-triangle, aperture, arrow-down-circle, arrow-down-left, arrow-down-right, arrow-down, arrow-left-circle, arrow-left, arrow-right-circle, arrow-right, arrow-up-circle, arrow-up-left, arrow-up-right, arrow-up, at-sign, calendar, cast, check, chevron-down, chevron-left, chevron-right, chevron-up, chevrons-down, chevrons-left, chevrons-right, chevrons-up, circle, clipboard, clock, code, columns, command, compass, corner-down-left, corner-down-right, corner-left-down, corner-left-up, corner-right-down, corner-right-up, corner-up-left, corner-up-right, crosshair, database, divide-circle, divide-square, dollar-sign, download, external-link, feather, frown, hash, headphones, help-circle, info, italic, key, layout, life-buoy, link-2, link, loader, lock, log-in, log-out, maximize, meh, minimize, minimize-2, minus-circle, minus-square, minus, monitor, moon, more-horizontal, more-vertical, move, music, navigation-2, navigation, octagon, pause-circle, percent, plus-circle, plus-square, plus, power, radio, rss, search, server, share, shopping-bag, sidebar, smartphone, smile, square, table-2, tablet, target, terminal, trash-2, trash, triangle, tv, type, upload, x-circle, x-octagon, x-square, x, zoom-in, zoom-out

The MIT License (MIT) (for the icons listed above)

Copyright (c) 2013-present Cole Bemis

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

*/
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

  // Ícones selecionados do Lucide 1.86.0 (ISC), https://lucide.dev/license.
  const searchIcon = "<svg aria-hidden=\"true\" focusable=\"false\" width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"m21 21-4.34-4.34\"></path><circle cx=\"11\" cy=\"11\" r=\"8\"></circle></svg>";

  function mount(header, lessonCatalog, {levels = []} = {}) {
    if (!header) return;

    const normalize = value => String(value ?? '').normalize('NFD')
      .replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
    const search = document.createElement('details');
    search.className = 'ism-lesson-search';
    search.innerHTML = '<summary>Buscar lições</summary><form role="search" aria-label="Buscar lições"><label for="ism-lesson-query">Título, tema ou expressão</label><div><input id="ism-lesson-query" type="search" placeholder="Digite em português ou inglês" required><button type="submit">Buscar</button></div></form><p role="status"></p><ul aria-label="Lições encontradas"></ul>';
    header.after(search);
    search.querySelector('summary').insertAdjacentHTML('afterbegin', searchIcon);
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
