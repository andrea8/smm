(function () {
  var pagePairs = {
    'index.html': 'accueil.html',
    'about-us.html': 'apropos.html',
    'suzuki-method.html': 'methode-suzuki.html',
    'membership.html': 'adhesion.html',
    'teachers.html': 'professeurs.html',
    'flute-teacher.html': 'professeure-de-flute.html',
    'piano-teachers.html': 'professeurs-de-piano.html',
    'violin-teachers.html': 'professeurs-de-violon.html',
    'viola-teachers.html': 'professeurs-de-violon-alto.html',
    'cello-teachers.html': 'professeurs-de-violoncelle.html',
    'music-school.html': 'ecole-de-musique.html',
    'early-childhood-education-teacher.html': 'professeur-de-early-childhood-education.html',
    'accompanists.html': 'accompagnateurs.html',
    'concerts-and-special-events.html': 'concerts-et-evenements-speciaux.html',
    'contact.html': 'nous-joindre.html',
    'smm-membership-form.html': 'formulaire-adhesion-smm.html'
  };

  function languageKey() {
    var lang = (document.documentElement.getAttribute('lang') || '').toLowerCase();
    return lang.indexOf('fr') === 0 ? 'fr' : 'en';
  }

  function reversePairs(pairs) {
    var reversed = {};
    Object.keys(pairs).forEach(function (key) {
      reversed[pairs[key]] = key;
    });
    return reversed;
  }

  function currentPageFile() {
    var path = window.location.pathname || '/';
    var file = path.split('/').pop() || 'index.html';
    if (!/\.html(?:$|[?#])/.test(file)) {
      file = 'index.html';
    }
    return file.replace(/[?#].*$/, '');
  }

  function isFrenchSection() {
    return /(^|\/)fr\//.test(window.location.pathname || '');
  }

  function normalizeLinks(root) {
    var map = {
      'about-us/index.html': 'about-us.html',
      'accompanists/index.html': 'accompanists.html',
      'cello-teachers/index.html': 'cello-teachers.html',
      'concerts-and-special-events/index.html': 'concerts-and-special-events.html',
      'contact/index.html': 'contact.html',
      'early-childhood-education-teacher/index.html': 'early-childhood-education-teacher.html',
      'flute-teacher/index.html': 'flute-teacher.html',
      'membership/index.html': 'membership.html',
      'music-school/index.html': 'music-school.html',
      'accueil/index.html': 'accueil.html',
      'adhesion/index.html': 'adhesion.html',
      'apropos/index.html': 'apropos.html',
      'accompagnateurs/index.html': 'accompagnateurs.html',
      'methode-suzuki/index.html': 'methode-suzuki.html',
      'nous-joindre/index.html': 'nous-joindre.html',
      'professeur-de-early-childhood-education/index.html': 'professeur-de-early-childhood-education.html',
      'professeure-de-flute/index.html': 'professeure-de-flute.html',
      'professeurs/index.html': 'professeurs.html',
      'professeurs-de-piano/index.html': 'professeurs-de-piano.html',
      'professeurs-de-violon/index.html': 'professeurs-de-violon.html',
      'professeurs-de-violon-alto/index.html': 'professeurs-de-violon-alto.html',
      'professeurs-de-violoncelle/index.html': 'professeurs-de-violoncelle.html',
      'ecole-de-musique/index.html': 'ecole-de-musique.html',
      'concerts-et-evenements-speciaux/index.html': 'concerts-et-evenements-speciaux.html',
      'formulaire-adhesion-smm/index.html': 'formulaire-adhesion-smm.html',
      'piano-teachers/index.html': 'piano-teachers.html',
      'smm-membership-form/index.html': 'smm-membership-form.html',
      'suzuki-method/index.html': 'suzuki-method.html',
      'teachers/index.html': 'teachers.html',
      'viola-teachers/index.html': 'viola-teachers.html',
      'violin-teachers/index.html': 'violin-teachers.html'
    };

    var links = root.querySelectorAll('a[href]');
    links.forEach(function (a) {
      var href = a.getAttribute('href');
      if (!href) return;
      var normalized = href;
      Object.keys(map).forEach(function (oldPath) {
        if (normalized.indexOf(oldPath) !== -1) {
          normalized = normalized.replace(oldPath, map[oldPath]);
        }
      });
      a.setAttribute('href', normalized);
    });
  }

  function fixLanguageSwitch(root) {
    var current = currentPageFile();
    var frForEn = pagePairs[current];
    var enForFr = reversePairs(pagePairs)[current];
    var isFr = languageKey() === 'fr';
    var target = isFr ? enForFr : frForEn;
    var prefix = isFr ? '../' : './fr/';
    if (!target) target = isFr ? 'index.html' : 'accueil.html';

    root.querySelectorAll('.lang-item a, a[hreflang="fr-CA"], a[hreflang="en-CA"]').forEach(function (link) {
      link.setAttribute('href', prefix + target);
    });
  }

  function markCurrentNav(root) {
    var current = window.location.pathname.split('/').pop() || 'index.html';
    root.querySelectorAll('.current-menu-item, .current_page_item').forEach(function (li) {
      li.classList.remove('current-menu-item', 'current_page_item');
    });
    root.querySelectorAll('a.menu-link').forEach(function (link) {
      var href = (link.getAttribute('href') || '').replace(/[?#].*$/, '');
      href = href.split('/').pop() || href;
      if (href === current) {
        var li = link.closest('li');
        if (li) {
          li.classList.add('current-menu-item', 'current_page_item');
        }
        link.setAttribute('aria-current', 'page');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }

  function inject(selector, url) {
    var target = document.querySelector(selector);
    if (!target) return Promise.resolve();
    return fetch(url)
      .then(function (res) {
        if (!res.ok) throw new Error('Failed to load partial: ' + url);
        return res.text();
      })
      .then(function (html) {
        target.outerHTML = html;
      });
  }

  var lang = languageKey();
  var assetsRoot = isFrenchSection() ? '../assets/' : './assets/';
  Promise.all([
    inject('#site-header-partial', assetsRoot + 'partials/' + lang + '-header.html'),
    inject('#site-footer-partial', assetsRoot + 'partials/' + lang + '-footer.html')
  ]).then(function () {
    normalizeLinks(document);
    fixLanguageSwitch(document);
    markCurrentNav(document);
  }).catch(function (error) {
    console.error('Failed to initialize the site header and footer.', error);
  });
})();
