/**
 * BeforeYouPost - Warning modal UI injected into the page.
 */

(function (global) {
  'use strict';

  const CONTAINER_ID = 'beforeyoupost-root';
  const MODAL_ID = 'beforeyoupost-modal';

  function createModal(reasons) {
    const root = document.getElementById(CONTAINER_ID);
    if (root) root.remove();

    const container = document.createElement('div');
    container.id = CONTAINER_ID;
    container.setAttribute('aria-hidden', 'false');

    const overlay = document.createElement('div');
    overlay.className = 'beforeyoupost-overlay';
    overlay.setAttribute('role', 'presentation');

    const modal = document.createElement('div');
    modal.id = MODAL_ID;
    modal.className = 'beforeyoupost-modal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-labelledby', 'beforeyoupost-title');
    modal.setAttribute('aria-modal', 'true');

    const reasonsList = reasons.length
      ? '<ul class="beforeyoupost-reasons">' +
        reasons.map((r) => '<li>' + escapeHtml(r) + '</li>').join('') +
        '</ul>'
      : '';

    modal.innerHTML =
      '<div class="beforeyoupost-header">' +
        '<span class="beforeyoupost-icon" aria-hidden="true">⚠</span>' +
        '<h2 id="beforeyoupost-title" class="beforeyoupost-title">Before you post</h2>' +
      '</div>' +
      '<p class="beforeyoupost-message">This message might come across as angry or something you could regret. Take a breath?</p>' +
      reasonsList +
      '<div class="beforeyoupost-actions">' +
        '<button type="button" class="beforeyoupost-btn beforeyoupost-btn-edit" data-action="edit">Edit message</button>' +
        '<button type="button" class="beforeyoupost-btn beforeyoupost-btn-cancel" data-action="cancel">Don’t post</button>' +
        '<button type="button" class="beforeyoupost-btn beforeyoupost-btn-post" data-action="post">Post anyway</button>' +
      '</div>';

    overlay.appendChild(modal);
    container.appendChild(overlay);
    document.body.appendChild(container);

    return container;
  }

  function escapeHtml(s) {
    const div = document.createElement('div');
    div.textContent = s;
    return div.innerHTML;
  }

  function show(reasons) {
    const container = createModal(reasons || []);
    const overlay = container.querySelector('.beforeyoupost-overlay');
    const modal = container.querySelector('.beforeyoupost-modal');

    const focusables = modal.querySelectorAll(
      'button[data-action], [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    const firstFocus = focusables[0];
    const lastFocus = focusables[focusables.length - 1];

    const previouslyActive = document.activeElement;

    const close = (result) => {
      container.setAttribute('aria-hidden', 'true');
      if (result === 'post') {
        resolvePromise(result);
      }
      container.addEventListener(
        'transitionend',
        () => {
          container.remove();
          if (typeof previouslyActive?.focus === 'function') {
            previouslyActive.focus();
          }
          if (result !== 'post') {
            resolvePromise(result);
          }
        },
        { once: true }
      );
      overlay.classList.add('beforeyoupost-out');
    };

    let resolvePromise;
    const resultPromise = new Promise((resolve) => {
      resolvePromise = resolve;
    });

    const handleAction = (e) => {
      const btn = e.target.closest('[data-action]');
      if (!btn) return;
      const action = btn.getAttribute('data-action');
      close(action);
    };

    const handleKey = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        close('cancel');
        return;
      }
      if (e.key === 'Tab') {
        if (e.shiftKey && document.activeElement === firstFocus) {
          e.preventDefault();
          lastFocus?.focus();
        } else if (!e.shiftKey && document.activeElement === lastFocus) {
          e.preventDefault();
          firstFocus?.focus();
        }
      }
    };

    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) close('cancel');
    });
    modal.addEventListener('click', handleAction);
    modal.addEventListener('keydown', handleKey);

    requestAnimationFrame(() => {
      overlay.classList.add('beforeyoupost-visible');
      firstFocus?.focus();
    });

    return resultPromise;
  }

  global.BeforeYouPost = global.BeforeYouPost || {};
  global.BeforeYouPost.modal = { show };
})(typeof window !== 'undefined' ? window : this);
