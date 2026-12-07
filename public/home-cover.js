(() => {
  const nav = document.querySelector('.young-home-nav');
  const more = document.getElementById('young-more');
  if (!nav || !more) return;

  const practice = document.getElementById('young-more-practice');
  const resources = document.getElementById('young-more-resources');
  const account = document.getElementById('young-more-account');
  const primary = new Set(['levels', 'learn', 'games']);
  const practiceLinks = new Set(['speaking-coach.html', 'listening-lab.html', 'conversation-lab.html', 'podcasts.html', 'debate.html']);

  function group(control) {
    if (!control.matches('button, a') || primary.has(control.id)) return;
    if (practiceLinks.has(control.getAttribute('href')) || control.hasAttribute('data-debate-entry') ||
        control.getAttribute('aria-controls') === 'ism-review-page') {
      practice.append(control);
    } else if (['premium', 'young-account-open', 'install-app'].includes(control.id) ||
        control.matches('a[href="assinatura.html"], a[href="professor.html"], a[href="contato.html"]')) {
      account.append(control);
    } else {
      resources.append(control);
    }
  }

  function collect() {
    for (const child of [...nav.children]) {
      if (child === more) continue;
      if (child.matches('details.nav-group')) {
        for (const control of [...child.children]) group(control);
        if (!child.querySelector('button,a')) child.remove();
      } else {
        group(child);
      }
    }
  }

  collect();
  // Other features register their own controls after the initial navigation is rendered.
  new MutationObserver(collect).observe(nav, { childList: true });
})();
