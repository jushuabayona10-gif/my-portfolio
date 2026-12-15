/* =========================================================
   Jushua V. Bayona — BSEMC Portfolio
   Small, dependency-free script:
   - mobile navigation + scroll progress
   - reveal-on-scroll animations
   - artwork lightbox
   - built-in page editor (text, images, duplicate/delete cards)
     with local autosave and a downloadable index.html
   ========================================================= */
(function () {
  'use strict';

  var STORAGE_KEY = 'jushua-portfolio-content-v1';
  var site = document.getElementById('site');
  var body = document.body;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  var editing = false;
  var dirty = false;
  var saveTimer = null;
  var toastTimer = null;
  var revealObserver = null;
  var spyObserver = null;
  var lastFocus = null;
  var pendingImage = null;

  function $(selector, context) {
    return (context || document).querySelector(selector);
  }

  function $$(selector, context) {
    return Array.prototype.slice.call((context || document).querySelectorAll(selector));
  }

  function normalize(value) {
    return (value || '').replace(/\s+/g, ' ').trim();
  }

  /* ---------------- saved content ---------------- */
  function restoreSavedContent() {
    var saved = null;
    try {
      saved = window.localStorage.getItem(STORAGE_KEY);
    } catch (error) {
      return;
    }
    if (!saved) return;
    try {
      var probe = document.createElement('div');
      probe.innerHTML = saved;
      if (!probe.querySelector('#main') || !probe.querySelector('#home')) return;
      site.innerHTML = saved;
    } catch (error) {
      /* Ignore a corrupt save and keep the original markup. */
    }
  }

  function cleanClone() {
    var clone = site.cloneNode(true);
    $$('[contenteditable]', clone).forEach(function (el) {
      el.removeAttribute('contenteditable');
      el.removeAttribute('spellcheck');
    });
    $$('.is-editing', clone).forEach(function (el) {
      el.classList.remove('is-editing');
    });
    return clone;
  }

  function syncTitle() {
    var name = normalize(($('.brand-name') || {}).textContent);
    if (name) document.title = name + ' — BSEMC Student & Creative';
  }

  function saveNow() {
    clearTimeout(saveTimer);
    try {
      window.localStorage.setItem(STORAGE_KEY, cleanClone().innerHTML);
      setDirty(false);
    } catch (error) {
      setDirty(true);
      showToast('Could not autosave — storage is full. Download the page to keep your changes.');
    }
    syncTitle();
  }

  function scheduleSave() {
    setDirty(true);
    clearTimeout(saveTimer);
    saveTimer = window.setTimeout(saveNow, 700);
  }

  function setDirty(value) {
    dirty = value;
    var status = $('#editor-status');
    if (!status) return;
    status.textContent = value ? 'Unsaved' : 'Saved';
    status.classList.toggle('is-dirty', value);
  }

  /* ---------------- toast ---------------- */
  function showToast(message) {
    var toast = $('#toast');
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toast.classList.remove('is-visible');
    }, 3600);
  }

  /* ---------------- navigation ---------------- */
  function closeNav() {
    body.classList.remove('nav-open');
    var button = $('#menu-btn');
    if (button) {
      button.setAttribute('aria-expanded', 'false');
      var label = button.querySelector('.sr-only');
      if (label) label.textContent = 'Open menu';
    }
  }

  function toggleNav() {
    var open = !body.classList.contains('nav-open');
    body.classList.toggle('nav-open', open);
    var button = $('#menu-btn');
    if (button) {
      button.setAttribute('aria-expanded', String(open));
      var label = button.querySelector('.sr-only');
      if (label) label.textContent = open ? 'Close menu' : 'Open menu';
    }
  }

  function updateScrollUi() {
    var root = document.documentElement;
    var max = root.scrollHeight - root.clientHeight;
    var progress = max > 0 ? Math.min(1, Math.max(0, root.scrollTop / max)) : 0;
    var bar = $('#progress-bar');
    if (bar) bar.style.transform = 'scaleX(' + progress.toFixed(4) + ')';
    var header = $('.site-header');
    if (header) header.classList.toggle('is-scrolled', root.scrollTop > 8);
  }

  /* ---------------- reveal on scroll ---------------- */
  function initReveals() {
    if (revealObserver) revealObserver.disconnect();
    var items = $$('[data-reveal]');
    if (!items.length) return;

    if (reduceMotion.matches || !('IntersectionObserver' in window)) {
      items.forEach(function (item) {
        item.classList.add('is-in');
      });
      return;
    }

    revealObserver = new IntersectionObserver(
      function (entries, observer) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-in');
          observer.unobserve(entry.target);
        });
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.06 }
    );

    items.forEach(function (item) {
      if (!item.classList.contains('is-in')) revealObserver.observe(item);
    });
  }

  /* ---------------- scroll spy ---------------- */
  function initScrollSpy() {
    if (spyObserver) spyObserver.disconnect();
    var links = $$('.nav a');
    var sections = links
      .map(function (link) {
        var href = link.getAttribute('href') || '';
        return href.charAt(0) === '#' ? document.getElementById(href.slice(1)) : null;
      })
      .filter(Boolean);

    if (!sections.length || !('IntersectionObserver' in window)) return;

    spyObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          links.forEach(function (link) {
            link.removeAttribute('aria-current');
          });
          var active = links.filter(function (link) {
            return link.getAttribute('href') === '#' + entry.target.id;
          })[0];
          if (active) active.setAttribute('aria-current', 'location');
        });
      },
      { rootMargin: '-45% 0px -50% 0px', threshold: 0 }
    );

    sections.forEach(function (section) {
      spyObserver.observe(section);
    });
  }

  /* ---------------- lightbox ---------------- */
  function openLightbox(src, alt, caption) {
    var lightbox = $('#lightbox');
    var image = $('#lightbox-img');
    var captionEl = $('#lightbox-cap');
    var close = $('#lightbox-close');
    if (!lightbox || !image) return;

    image.src = src;
    image.alt = alt || '';
    if (captionEl) captionEl.textContent = caption || '';
    lightbox.classList.add('is-open');
    lightbox.setAttribute('aria-hidden', 'false');
    body.style.overflow = 'hidden';
    lastFocus = document.activeElement;
    if (close) close.focus();
  }

  function closeLightbox() {
    var lightbox = $('#lightbox');
    if (!lightbox || !lightbox.classList.contains('is-open')) return;
    lightbox.classList.remove('is-open');
    lightbox.setAttribute('aria-hidden', 'true');
    body.style.overflow = '';
    if (lastFocus && document.contains(lastFocus)) lastFocus.focus();
  }

  /* ---------------- image replacement ---------------- */
  function shrinkImage(file, maxSize) {
    return new Promise(function (resolve, reject) {
      var url = URL.createObjectURL(file);
      var image = new Image();

      image.onload = function () {
        try {
          var width = image.naturalWidth;
          var height = image.naturalHeight;
          var scale = Math.min(1, maxSize / Math.max(width, height));
          width = Math.max(1, Math.round(width * scale));
          height = Math.max(1, Math.round(height * scale));

          var canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          var context = canvas.getContext('2d');
          context.fillStyle = '#f5efe3';
          context.fillRect(0, 0, width, height);
          context.drawImage(image, 0, 0, width, height);

          URL.revokeObjectURL(url);
          resolve(canvas.toDataURL('image/jpeg', 0.84));
        } catch (error) {
          URL.revokeObjectURL(url);
          reject(error);
        }
      };

      image.onerror = function () {
        URL.revokeObjectURL(url);
        reject(new Error('The image could not be read.'));
      };

      image.src = url;
    });
  }

  function replaceImage(file) {
    if (!pendingImage || !file) return;
    if (!/^image\//.test(file.type)) {
      showToast('Please choose an image file.');
      return;
    }

    showToast('Preparing image…');

    shrinkImage(file, 1400)
      .then(function (dataUrl) {
        pendingImage.removeAttribute('srcset');
        pendingImage.removeAttribute('sizes');
        pendingImage.removeAttribute('width');
        pendingImage.removeAttribute('height');
        pendingImage.src = dataUrl;
        scheduleSave();
        showToast('Image replaced. Download the page to make it permanent.');
      })
      .catch(function () {
        showToast('Sorry, that image could not be loaded.');
      })
      .finally(function () {
        pendingImage = null;
      });
  }

  /* ---------------- editing ---------------- */
  function setEditing(on) {
    editing = on;
    body.classList.toggle('is-editing', on);

    var toggle = $('#edit-toggle');
    if (toggle) {
      toggle.setAttribute('aria-pressed', String(on));
      toggle.setAttribute('aria-label', on ? 'Done editing' : 'Edit page');
      var label = toggle.querySelector('.edit-label');
      if (label) label.textContent = on ? 'Done editing' : 'Edit page';
      var icon = toggle.querySelector('.edit-icon');
      if (icon) icon.textContent = on ? '✓' : '✎';
    }

    var panel = $('#editor-panel');
    if (panel) panel.hidden = !on;
    var hint = $('#edit-hint');
    if (hint) hint.hidden = !on;

    $$('[data-edit]').forEach(function (el) {
      if (on) {
        el.setAttribute('contenteditable', 'true');
        el.setAttribute('spellcheck', 'true');
      } else {
        el.removeAttribute('contenteditable');
        el.removeAttribute('spellcheck');
      }
    });

    if (on) {
      closeNav();
      closeLightbox();
      setDirty(false);
      showToast('Edit mode on — click any text or photo.');
    } else {
      saveNow();
      showToast('Saved in this browser.');
    }
  }

  function duplicateCard(card) {
    if (!card) return;
    var clone = card.cloneNode(true);
    clone.classList.add('is-in');
    $$('[data-edit]', clone).forEach(function (el) {
      el.setAttribute('contenteditable', 'true');
      el.setAttribute('spellcheck', 'true');
    });
    card.parentNode.insertBefore(clone, card.nextSibling);

    clone.scrollIntoView({
      behavior: reduceMotion.matches ? 'auto' : 'smooth',
      block: 'center'
    });

    var first = $('[data-edit]', clone);
    if (first) {
      window.setTimeout(function () {
        first.focus();
      }, 350);
    }

    scheduleSave();
    showToast('Card duplicated — edit the copy, then download the page.');
  }

  function addCard(selector) {
    var cards = $$(selector);
    if (!cards.length) return;
    duplicateCard(cards[cards.length - 1]);
  }

  function deleteCard(card) {
    if (!card) return;
    var ok = window.confirm('Delete this card? Saved edits in this browser will update too.');
    if (!ok) return;
    card.remove();
    scheduleSave();
    showToast('Card deleted.');
  }

  function exportPage() {
    if (editing) setEditing(false);
    saveNow();

    var clone = document.documentElement.cloneNode(true);
    var cloneBody = clone.querySelector('body');
    if (cloneBody) {
      cloneBody.classList.remove('is-editing', 'nav-open');
      cloneBody.style.overflow = '';
    }

    $$('[contenteditable]', clone).forEach(function (el) {
      el.removeAttribute('contenteditable');
      el.removeAttribute('spellcheck');
    });

    var lightbox = clone.querySelector('#lightbox');
    if (lightbox) {
      lightbox.classList.remove('is-open');
      lightbox.setAttribute('aria-hidden', 'true');
    }
    var panel = clone.querySelector('#editor-panel');
    if (panel) panel.hidden = true;
    var hint = clone.querySelector('#edit-hint');
    if (hint) hint.hidden = true;
    var toast = clone.querySelector('#toast');
    if (toast) toast.classList.remove('is-visible');
    var toggle = clone.querySelector('#edit-toggle');
    if (toggle) {
      toggle.setAttribute('aria-pressed', 'false');
      toggle.setAttribute('aria-label', 'Edit page');
      var label = toggle.querySelector('.edit-label');
      if (label) label.textContent = 'Edit page';
      var icon = toggle.querySelector('.edit-icon');
      if (icon) icon.textContent = '✎';
    }

    var html = '<!DOCTYPE html>\n' + clone.outerHTML;
    var blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    var link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'index.html';
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(function () {
      URL.revokeObjectURL(link.href);
    }, 1500);

    showToast('index.html downloaded. Upload it to GitHub to publish your edits.');
  }

  /* ---------------- event wiring ---------------- */
  document.addEventListener('click', function (event) {
    var target = event.target;

    if (!editing) {
      var lightboxTrigger = target.closest('[data-lightbox]');
      if (lightboxTrigger) {
        event.preventDefault();
        var figure = lightboxTrigger.closest('figure');
        var image = lightboxTrigger.querySelector('img');
        var title = figure ? normalize(($('h3', figure) || {}).textContent) : '';
        var type = figure ? normalize(($('.work-type', figure) || {}).textContent) : '';
        if (image) {
          openLightbox(
            image.currentSrc || image.src,
            image.alt,
            [title, type].filter(Boolean).join(' — ')
          );
        }
        return;
      }
    }

    var editorButton = target.closest('#edit-toggle');
    if (editorButton) {
      setEditing(!editing);
      return;
    }

    if (target.closest('#export-btn')) {
      exportPage();
      return;
    }

    if (target.closest('#reset-btn')) {
      var ok = window.confirm(
        'Remove the edits saved in this browser and reload the original page? Download your page first if you want to keep it.'
      );
      if (!ok) return;
      try {
        window.localStorage.removeItem(STORAGE_KEY);
      } catch (error) {
        /* ignore */
      }
      window.location.reload();
      return;
    }

    if (target.closest('#menu-btn')) {
      toggleNav();
      return;
    }

    if (target.closest('.nav a')) {
      closeNav();
      return;
    }

    if (body.classList.contains('nav-open') && !target.closest('.site-header')) {
      closeNav();
    }
  });

  /* While editing, links should not navigate away. */
  document.addEventListener(
    'click',
    function (event) {
      if (!editing) return;
      var anchor = event.target.closest('a');
      if (anchor && !event.target.closest('.editor')) {
        event.preventDefault();
      }
    },
    true
  );

  site.addEventListener('click', function (event) {
    if (editing) {
      var img = event.target.closest('img[data-editable]');
      if (img) {
        event.preventDefault();
        event.stopPropagation();
        pendingImage = img;
        var input = $('#image-input');
        if (input) {
          input.value = '';
          input.click();
        }
        return;
      }

      var actionBtn = event.target.closest('[data-action]');
      if (actionBtn) {
        event.preventDefault();
        var action = actionBtn.getAttribute('data-action');
        var card = actionBtn.closest('[data-card]');

        if (action === 'duplicate') duplicateCard(card);
        else if (action === 'delete') deleteCard(card);
        else if (action === 'add-project') addCard('.project-list .project');
        else if (action === 'add-work') addCard('.works-grid .work');
        return;
      }
    }

  });

  document.addEventListener('click', function (event) {
    if (event.target.closest('#lightbox-close')) {
      closeLightbox();
      return;
    }
    var lightbox = event.target.closest('#lightbox');
    if (lightbox && event.target === lightbox) {
      closeLightbox();
    }
  });

  document.addEventListener('input', function (event) {
    if (!editing) return;
    if (event.target.closest('[data-edit]')) scheduleSave();
  });

  site.addEventListener('keydown', function (event) {
    if (!editing) return;
    var editable = event.target.closest('[data-edit]');
    if (!editable) return;

    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      editable.blur();
    }

    if (event.key === 'Escape') {
      event.preventDefault();
      editable.blur();
    }
  });

  site.addEventListener('paste', function (event) {
    if (!editing) return;
    var editable = event.target.closest('[data-edit]');
    if (!editable) return;
    event.preventDefault();
    var text = (event.clipboardData || window.clipboardData).getData('text/plain');
    if (text) document.execCommand('insertText', false, text);
  });

  var imageInput = $('#image-input');
  if (imageInput) {
    imageInput.addEventListener('change', function () {
      var file = imageInput.files && imageInput.files[0];
      if (file) replaceImage(file);
      else pendingImage = null;
    });
  }

  document.addEventListener('keydown', function (event) {
    if (event.key !== 'Escape') return;
    if ($('#lightbox') && $('#lightbox').classList.contains('is-open')) {
      closeLightbox();
      return;
    }
    if (body.classList.contains('nav-open')) closeNav();
  });

  window.addEventListener('scroll', updateScrollUi, { passive: true });
  window.addEventListener('resize', function () {
    if (window.innerWidth > 900) closeNav();
    updateScrollUi();
  });

  window.addEventListener('beforeunload', function () {
    if (editing && dirty) saveNow();
  });

  /* ---------------- boot ---------------- */
  restoreSavedContent();
  initReveals();
  initScrollSpy();
  updateScrollUi();
  syncTitle();
})();
