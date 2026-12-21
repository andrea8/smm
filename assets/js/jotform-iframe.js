document.addEventListener('load', function (event) {
  if (event.target instanceof HTMLIFrameElement && event.target.id.indexOf('JotFormIFrame-') === 0) {
    window.parent.scrollTo(0, 0);
  }
}, true);
