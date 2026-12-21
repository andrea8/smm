(function () {
  var pages = [
    'index.html', 'about-us.html', 'suzuki-method.html', 'membership.html',
    'teachers.html', 'flute-teacher.html', 'piano-teachers.html',
    'violin-teachers.html', 'viola-teachers.html', 'cello-teachers.html',
    'music-school.html', 'early-childhood-education-teacher.html',
    'accompanists.html', 'concerts-and-special-events.html', 'contact.html',
    'smm-membership-form.html'
  ];
  var form = document.querySelector('.search-form');
  var field = form.querySelector('.search-field');
  var results = document.querySelector('.search-results');
  var request = 0;

  async function search(query) {
    var current = ++request;
    results.textContent = 'Searching…';
    try {
      var documents = await Promise.all(pages.map(async function (url) {
        var response = await fetch(url);
        if (!response.ok) throw new Error('Failed to load ' + url + ': ' + response.status);
        var html = await response.text();
        return { url: url, document: new DOMParser().parseFromString(html, 'text/html') };
      }));
      if (current !== request) return;
      var terms = query.toLocaleLowerCase().split(/\s+/);
      var matches = documents.filter(function (item) {
        var text = (item.document.querySelector('main') || item.document.body).textContent.toLocaleLowerCase();
        return terms.every(function (term) { return text.indexOf(term) !== -1; });
      });
      results.textContent = matches.length ? 'Search results:' : 'No results found.';
      if (matches.length) {
        var list = document.createElement('ul');
        matches.forEach(function (item) {
          var entry = document.createElement('li');
          var link = document.createElement('a');
          link.href = item.url;
          link.textContent = item.document.title;
          entry.append(link);
          list.append(entry);
        });
        results.append(list);
      }
    } catch (error) {
      if (current !== request) return;
      console.error('Unable to search the site.', error);
      results.textContent = 'Search is unavailable. Please try again.';
    }
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    var query = field.value.trim();
    if (query) search(query);
  });
  var initialQuery = new URLSearchParams(location.search).get('s');
  if (initialQuery && initialQuery.trim()) {
    field.value = initialQuery;
    search(initialQuery.trim());
  }
})();
