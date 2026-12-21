(function () {
  document.addEventListener('click', function (event) {
    var menuButton = event.target.closest('.menu-toggle');
    if (menuButton) {
      var navigation = document.getElementById(menuButton.getAttribute('aria-controls'));
      var open = menuButton.getAttribute('aria-expanded') !== 'true';
      menuButton.setAttribute('aria-expanded', String(open));
      navigation.classList.toggle('is-open', open);
      return;
    }

    var submenuButton = event.target.closest('.submenu-toggle');
    if (submenuButton) {
      var expanded = submenuButton.getAttribute('aria-expanded') !== 'true';
      submenuButton.setAttribute('aria-expanded', String(expanded));
      submenuButton.closest('.has-submenu').classList.toggle('is-open', expanded);
    }
  });

  var animated = document.querySelectorAll('.layout-invisible');
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });
    animated.forEach(function (element) { observer.observe(element); });
  } else {
    animated.forEach(function (element) { element.classList.add('is-visible'); });
  }

  var links = Array.from(document.querySelectorAll('[data-lightbox]'));
  if (!links.length) return;

  var french = document.documentElement.lang.toLowerCase().indexOf('fr') === 0;
  var labels = french
    ? { close: 'Fermer', previous: 'Précédent', next: 'Suivant', zoom: 'Zoom', fullscreen: 'Plein écran' }
    : { close: 'Close', previous: 'Previous', next: 'Next', zoom: 'Zoom', fullscreen: 'Fullscreen' };
  var dialog = document.createElement('dialog');
  dialog.className = 'lightbox';
  dialog.setAttribute('aria-label', french ? 'Galerie de photos' : 'Photo gallery');

  var content = document.createElement('div');
  content.className = 'lightbox-content';
  var toolbar = document.createElement('div');
  toolbar.className = 'lightbox-toolbar';
  var counter = document.createElement('span');

  function button(label, text) {
    var element = document.createElement('button');
    element.type = 'button';
    element.setAttribute('aria-label', label);
    element.textContent = text;
    return element;
  }

  var zoom = button(labels.zoom, '⊕');
  var fullscreen = button(labels.fullscreen, '⛶');
  var close = button(labels.close, '×');
  toolbar.append(counter, zoom, fullscreen, close);

  var stage = document.createElement('div');
  stage.className = 'lightbox-stage';
  var previous = button(labels.previous, '‹');
  var image = document.createElement('img');
  var next = button(labels.next, '›');
  stage.append(previous, image, next);
  var caption = document.createElement('div');
  caption.className = 'lightbox-caption';
  content.append(toolbar, stage, caption);
  dialog.append(content);
  document.body.append(dialog);

  var group = [];
  var index = 0;
  var trigger;
  function showImage() {
    var link = group[index];
    var thumbnail = link.querySelector('img');
    image.src = link.href;
    image.alt = thumbnail ? thumbnail.alt : '';
    image.classList.remove('is-zoomed');
    counter.textContent = (index + 1) + ' / ' + group.length;
    var figure = link.closest('figure');
    var description = figure && figure.querySelector('figcaption');
    caption.textContent = description ? description.textContent : image.alt;
  }
  function move(amount) {
    index = (index + amount + group.length) % group.length;
    showImage();
  }
  links.forEach(function (link) {
    link.addEventListener('click', function (event) {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      trigger = link;
      group = links.filter(function (candidate) { return candidate.dataset.lightbox === link.dataset.lightbox; });
      index = group.indexOf(link);
      showImage();
      dialog.showModal();
      close.focus();
    });
  });
  previous.addEventListener('click', function () { move(-1); });
  next.addEventListener('click', function () { move(1); });
  zoom.addEventListener('click', function () { image.classList.toggle('is-zoomed'); });
  image.addEventListener('click', function () { image.classList.toggle('is-zoomed'); });
  fullscreen.addEventListener('click', function () {
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(function (error) { console.error('Unable to exit fullscreen.', error); });
    } else if (content.requestFullscreen) {
      content.requestFullscreen().catch(function (error) { console.error('Unable to enter fullscreen.', error); });
    }
  });
  close.addEventListener('click', function () { dialog.close(); });
  dialog.addEventListener('click', function (event) { if (event.target === dialog) dialog.close(); });
  dialog.addEventListener('close', function () {
    if (document.fullscreenElement === content) {
      document.exitFullscreen().catch(function (error) { console.error('Unable to exit fullscreen.', error); });
    }
    if (trigger) trigger.focus();
  });
  dialog.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') {
      event.preventDefault();
      dialog.close();
    }
    if (event.key === 'ArrowRight') move(1);
    if (event.key === 'ArrowLeft') move(-1);
  });
})();
