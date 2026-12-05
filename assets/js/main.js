(function () {
  'use strict';

  /* ------------------------------------------------------------------------
     1. Light / Dark Theme Toggle (defaults to OS prefers-color-scheme)
     ------------------------------------------------------------------------ */
  var root = document.documentElement;
  var themeToggleDesktop = document.getElementById('theme-toggle');
  var themeToggleMobile = document.getElementById('theme-toggle-mobile');
  var themeLabel = themeToggleDesktop
    ? themeToggleDesktop.querySelector('.theme-toggle-label')
    : null;

  function currentTheme() {
    return root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
  }

  function applyTheme(theme, persist) {
    root.setAttribute('data-theme', theme);
    var nextLabel = theme === 'dark' ? 'Light mode' : 'Dark mode';
    if (themeLabel) {
      themeLabel.textContent = theme === 'dark' ? 'Light' : 'Dark';
    }
    if (themeToggleDesktop) {
      themeToggleDesktop.setAttribute('aria-label', 'Switch to ' + nextLabel.toLowerCase());
      themeToggleDesktop.setAttribute('title', 'Switch to ' + nextLabel.toLowerCase());
    }
    if (themeToggleMobile) {
      themeToggleMobile.setAttribute('aria-label', 'Switch to ' + nextLabel.toLowerCase());
      themeToggleMobile.setAttribute('title', 'Switch to ' + nextLabel.toLowerCase());
    }
    if (persist) {
      try {
        localStorage.setItem('theme', theme);
      } catch (e) {
        // Ignore storage errors (e.g., private browsing)
      }
    }
  }

  function handleThemeToggle() {
    var next = currentTheme() === 'dark' ? 'light' : 'dark';
    applyTheme(next, true);
  }

  applyTheme(currentTheme(), false);

  if (themeToggleDesktop) {
    themeToggleDesktop.addEventListener('click', handleThemeToggle);
  }
  if (themeToggleMobile) {
    themeToggleMobile.addEventListener('click', handleThemeToggle);
  }

  // Sync automatically if OS theme changes and user hasn't manually overridden
  if (window.matchMedia) {
    var mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    var onSystemChange = function (event) {
      try {
        if (!localStorage.getItem('theme')) {
          applyTheme(event.matches ? 'dark' : 'light', false);
        }
      } catch (e) {
        applyTheme(event.matches ? 'dark' : 'light', false);
      }
    };
    if (mediaQuery.addEventListener) {
      mediaQuery.addEventListener('change', onSystemChange);
    } else if (mediaQuery.addListener) {
      mediaQuery.addListener(onSystemChange);
    }
  }

  /* ------------------------------------------------------------------------
     2. ROT13 Email Decoder (preserves spam obfuscation)
     ------------------------------------------------------------------------ */
  function rot13(str) {
    return str.replace(/[a-zA-Z]/g, function (c) {
      var base = c <= 'Z' ? 90 : 122;
      var code = c.charCodeAt(0) + 13;
      return String.fromCharCode(base >= code ? code : code - 26);
    });
  }

  var emailLink = document.getElementById('email-link');
  if (emailLink && emailLink.dataset.email) {
    emailLink.addEventListener('click', function (event) {
      var encoded = emailLink.dataset.email;
      if (!encoded) return;
      var decoded = rot13(encoded);
      emailLink.setAttribute('href', decoded);
      emailLink.removeAttribute('data-email');
      var address = decoded.replace(/^mailto:/i, '');
      emailLink.setAttribute('title', address);
      emailLink.setAttribute('aria-label', 'Email ' + address);
      // Allow browser to follow the newly decoded mailto: link
      event.stopPropagation();
    });
  }

  /* ------------------------------------------------------------------------
     3. BibTeX Drawer Toggle & One-Click Copy
     ------------------------------------------------------------------------ */
  document.addEventListener('click', function (event) {
    var bibBtn = event.target.closest('[data-bib-target]');
    if (bibBtn) {
      var targetId = bibBtn.getAttribute('data-bib-target');
      var drawer = document.getElementById(targetId);
      if (drawer) {
        var isHidden = drawer.hasAttribute('hidden');
        if (isHidden) {
          drawer.removeAttribute('hidden');
          bibBtn.setAttribute('aria-expanded', 'true');
        } else {
          drawer.setAttribute('hidden', '');
          bibBtn.setAttribute('aria-expanded', 'false');
        }
      }
      return;
    }

    var copyBtn = event.target.closest('[data-copy-target]');
    if (copyBtn) {
      var codeId = copyBtn.getAttribute('data-copy-target');
      var codeEl = document.getElementById(codeId);
      if (!codeEl) return;
      var text = codeEl.textContent || '';
      var showCopied = function () {
        copyBtn.textContent = 'Copied';
        copyBtn.classList.add('is-copied');
        window.setTimeout(function () {
          copyBtn.textContent = 'Copy';
          copyBtn.classList.remove('is-copied');
        }, 1800);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(showCopied).catch(function () {});
      } else {
        var area = document.createElement('textarea');
        area.value = text;
        area.style.position = 'fixed';
        area.style.opacity = '0';
        document.body.appendChild(area);
        area.select();
        try {
          document.execCommand('copy');
          showCopied();
        } catch (e) {
          // Ignore fallback errors
        }
        document.body.removeChild(area);
      }
    }
  });

  /* ------------------------------------------------------------------------
     4. Expand / Collapse Earlier News
     ------------------------------------------------------------------------ */
  var toggleNewsBtn = document.getElementById('toggle-news-btn');
  if (toggleNewsBtn) {
    var extraItems = document.querySelectorAll('.news-item-extra');
    var labelEl = toggleNewsBtn.querySelector('.toggle-label');
    var collapsedLabel = labelEl ? labelEl.textContent : 'Show earlier news';

    toggleNewsBtn.addEventListener('click', function () {
      var expanded = toggleNewsBtn.getAttribute('aria-expanded') === 'true';
      var nextState = !expanded;
      toggleNewsBtn.setAttribute('aria-expanded', String(nextState));
      extraItems.forEach(function (item) {
        item.classList.toggle('is-hidden', !nextState);
      });
      if (labelEl) {
        labelEl.textContent = nextState ? 'Show fewer' : collapsedLabel;
      }
    });
  }

  /* ------------------------------------------------------------------------
     5. Active Section Scroll-Spy for Desktop & Mobile Nav
     ------------------------------------------------------------------------ */
  var sections = Array.prototype.slice.call(document.querySelectorAll('section.content-section[id]'));
  var desktopLinks = Array.prototype.slice.call(document.querySelectorAll('.site-nav .nav-link[href*="#"]'));
  var mobileLinks = Array.prototype.slice.call(document.querySelectorAll('.mobile-nav-link[href*="#"]'));

  function setActiveNav(id) {
    var update = function (links) {
      links.forEach(function (link) {
        var href = link.getAttribute('href') || '';
        var hash = href.split('#')[1];
        link.classList.toggle('is-active', hash === id);
      });
    };
    update(desktopLinks);
    update(mobileLinks);
  }

  if (sections.length) {
    var ticking = false;

    var updateScrollSpy = function () {
      ticking = false;
      var scrollBottom = window.scrollY + window.innerHeight;
      var docHeight = document.documentElement.scrollHeight;
      if (docHeight - scrollBottom < 48) {
        setActiveNav(sections[sections.length - 1].id);
        return;
      }

      var offset = window.innerWidth <= 539 ? 130 : 100;
      var activeId = sections[0].id;
      for (var i = 0; i < sections.length; i++) {
        if (sections[i].getBoundingClientRect().top <= offset) {
          activeId = sections[i].id;
        }
      }
      setActiveNav(activeId);
    };

    window.addEventListener(
      'scroll',
      function () {
        if (!ticking) {
          ticking = true;
          window.requestAnimationFrame(updateScrollSpy);
        }
      },
      { passive: true }
    );
    window.addEventListener('resize', updateScrollSpy, { passive: true });
    updateScrollSpy();
  }
})();
