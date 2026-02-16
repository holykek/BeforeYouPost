/**
 * BeforeYouPost - Content script: intercepts post/send on Facebook, Messenger, Reddit, YouTube.
 */

(function () {
  'use strict';

  const host = window.location.hostname.toLowerCase();
  const isFacebook = host.includes('facebook.com');
  const isMessenger = host.includes('messenger.com');
  const isReddit = host.includes('reddit.com');
  const isYouTube = host.includes('youtube.com');

  if (!isFacebook && !isMessenger && !isReddit && !isYouTube) return;

  const detector = window.BeforeYouPost?.detector;
  const modal = window.BeforeYouPost?.modal;
  if (!detector || !modal) return;

  let allowNextSubmit = false;
  let allowNextEnter = false;

  function getTextFromElement(el) {
    if (!el) return '';
    if (el.tagName === 'TEXTAREA' || el.tagName === 'INPUT') return (el.value || '').trim();
    if (el.isContentEditable) return (el.innerText || el.textContent || '').trim();
    return '';
  }

  function getAssociatedInput(clickTarget) {
    const active = document.activeElement;
    if (active && (active.tagName === 'TEXTAREA' || active.tagName === 'INPUT' || active.isContentEditable)) {
      const text = getTextFromElement(active);
      if (text.length >= 3) return { input: active, text };
    }

    const form = clickTarget.closest('form');
    if (form) {
      const textarea = form.querySelector('textarea');
      if (textarea) {
        const text = (textarea.value || '').trim();
        if (text.length >= 3) return { input: textarea, text };
      }
    }

    var container = clickTarget.closest('[role="dialog"], [role="presentation"], form, [data-editor], .contenteditable-root, [contenteditable="true"]') || clickTarget.closest('div[class*="comment"], div[class*="composer"], div[class*="post"]');
    if (!container && (isFacebook || isMessenger)) {
      container = clickTarget.closest('div[role="application"], [data-pagelet]');
    }
    if (!container && isYouTube) {
      container = clickTarget.closest('ytd-comment-simplebox-renderer, ytd-commentbox, ytd-comment-dialog-renderer, #comment-dialog');
    }
    if (container) {
      const editable = container.querySelector('textarea, [contenteditable="true"], [contenteditable], [role="textbox"]');
      if (editable) {
        const text = getTextFromElement(editable);
        if (text.length >= 3) return { input: editable, text };
      }
    }

    if (isFacebook || isMessenger) {
      const textbox = document.querySelector('[role="textbox"][contenteditable="true"], [contenteditable="true"][data-lexical-editor], [aria-label*="Message" i][contenteditable="true"]');
      if (textbox) {
        const text = getTextFromElement(textbox);
        if (text.length >= 3) return { input: textbox, text };
      }
    }

    if (isYouTube) {
      const ytInput = document.querySelector('#contenteditable-root, ytd-comment-simplebox-renderer [contenteditable="true"], ytd-commentbox [contenteditable="true"], #comment-dialog [contenteditable="true"]');
      if (ytInput) {
        const text = getTextFromElement(ytInput);
        if (text.length >= 3) return { input: ytInput, text };
      }
    }

    const anyEditable = document.querySelector('textarea:focus, [contenteditable="true"]:focus, [contenteditable]:focus, [role="textbox"]:focus');
    if (anyEditable) {
      const text = getTextFromElement(anyEditable);
      if (text.length >= 3) return { input: anyEditable, text };
    }

    const lastTextarea = document.querySelector('form textarea, textarea[placeholder*="comment" i], textarea[placeholder*="post" i], textarea[placeholder*="message" i], textarea[placeholder*="reply" i]');
    if (lastTextarea) {
      const text = (lastTextarea.value || '').trim();
      if (text.length >= 3) return { input: lastTextarea, text };
    }

    const lastContentEditable = document.querySelector('[contenteditable="true"], [role="textbox"]');
    if (lastContentEditable) {
      const text = getTextFromElement(lastContentEditable);
      if (text.length >= 3) return { input: lastContentEditable, text };
    }

    return null;
  }

  function getButtonLabel(el) {
    if (!el || !el.getAttribute) return '';
    const ariaLabel = el.getAttribute('aria-label');
    if (ariaLabel) return ariaLabel.toLowerCase();
    const text = (el.innerText || el.textContent || el.value || '').toLowerCase();
    if (text) return text;
    const withLabel = el.closest && el.closest('[aria-label]');
    if (withLabel) return (withLabel.getAttribute('aria-label') || '').toLowerCase();
    return '';
  }

  function isMessageInput(el) {
    if (!el) return false;
    if (el.tagName === 'TEXTAREA' || (el.tagName === 'INPUT' && (el.type === 'text' || !el.type))) return true;
    if (el.getAttribute && (el.getAttribute('contenteditable') === 'true' || el.getAttribute('role') === 'textbox')) return true;
    return !!el.isContentEditable;
  }

  function findSendButtonForInput(inputEl) {
    if (!inputEl || !inputEl.closest) return null;
    const form = inputEl.closest('form');
    if (form) {
      const btn = form.querySelector('button[type="submit"], input[type="submit"], [role="button"][aria-label], [aria-label*="Send"], [aria-label*="send"]');
      if (btn && isSubmitButton(btn)) return btn;
    }
    var container = inputEl.closest('form, [role="dialog"], [role="presentation"], [data-pagelet], div[class*="composer"], div[class*="comment"], div[class*="post"]') || inputEl.closest('div');
    if (isYouTube) {
      const ytContainer = inputEl.closest('ytd-comment-simplebox-renderer, ytd-commentbox, ytd-comment-dialog-renderer');
      if (ytContainer) container = ytContainer;
    }
    if (container) {
      var buttons = container.querySelectorAll('button, [role="button"], [aria-label*="Send"], [aria-label*="send"], [aria-label*="Envoyer"]');
      if (isYouTube) {
        buttons = container.querySelectorAll('ytd-button-renderer, tp-yt-paper-button, button, #submit-button, [role="button"]');
      }
      for (let i = 0; i < buttons.length; i++) {
        if (isSubmitButton(buttons[i])) return buttons[i];
      }
    }
    return null;
  }

  function isSubmitButton(el) {
    if (!el || !el.closest) return false;
    const node = el.closest('button, [role="button"], a, input[type="submit"], div[role="button"], [aria-label]') || el;
    const tag = node.tagName && node.tagName.toLowerCase();
    const role = (node.getAttribute && node.getAttribute('role')) || '';
    const type = (node.getAttribute && node.getAttribute('type')) || '';
    const label = getButtonLabel(node);

    if (isReddit) {
      if (tag === 'button' && (type === 'submit' || /comment|reply|post|submit/.test(label))) return true;
      if (label.includes('comment') || label.includes('reply') || label.includes('post')) return true;
    }

    if (isYouTube) {
      if (label.includes('comment') || label.includes('reply') || /^submit$/.test(label.trim())) return true;
      if (role === 'button' && /comment|reply/.test(label)) return true;
    }

    if (isFacebook || isMessenger) {
      if (tag === 'button' && (type === 'submit' || /post|comment|send|reply/.test(label))) return true;
      if (role === 'button' && /post|comment|send|reply|submit/.test(label)) return true;
      if (/^(post|comment|send|reply|submit)$/.test(label.trim())) return true;
      if (/send|post|comment|reply|message/.test(label)) return true;
      if (/^(send|envoyer|versturen|invia|senden|wyślij|enviar)$/.test(label.trim())) return true;
    }

    return false;
  }

  function handleClick(e) {
    if (e.target.closest('#beforeyoupost-root')) return;

    if (allowNextSubmit) {
      allowNextSubmit = false;
      return;
    }

    var submitEl = e.target.closest('button, [role="button"], input[type="submit"], a, div[role="button"], ytd-button-renderer');
    if (!submitEl && (isFacebook || isMessenger)) {
      submitEl = e.target.closest('[aria-label*="Send" i], [aria-label*="Envoyer" i], [aria-label*="Versturen" i], [aria-label*="Invia" i], [aria-label*="Senden" i], [aria-label*="Wyślij" i], [aria-label*="Enviar" i]');
    }
    if (!submitEl && isYouTube) {
      submitEl = e.target.closest('ytd-button-renderer, tp-yt-paper-button, #submit-button');
    }
    if (!submitEl || !isSubmitButton(submitEl)) return;

    const pair = getAssociatedInput(submitEl);
    if (!pair || !pair.text) return;

    const result = detector.analyze(pair.text);
    if (!result.shouldWarn) return;

    e.preventDefault();
    e.stopPropagation();
    e.stopImmediatePropagation();

    modal.show(result.reasons).then((action) => {
      if (action === 'post') {
        triggerSend(submitEl);
      } else if (action === 'edit' && pair.input) {
        pair.input.focus();
        if (pair.input.tagName === 'TEXTAREA' || pair.input.tagName === 'INPUT') {
          pair.input.setSelectionRange(pair.input.value.length, pair.input.value.length);
        }
      }
    });
  }

  function triggerSend(submitEl) {
    allowNextSubmit = true;
    const rect = submitEl.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    const opts = { bubbles: true, cancelable: true, view: window, clientX: x, clientY: y };
    submitEl.dispatchEvent(new MouseEvent('mousedown', { ...opts, button: 0, buttons: 1 }));
    submitEl.dispatchEvent(new MouseEvent('mouseup', { ...opts, button: 0, buttons: 0 }));
    submitEl.dispatchEvent(new MouseEvent('click', { ...opts, button: 0, detail: 1 }));
  }

  function handleKeydown(e) {
    if (e.key !== 'Enter' || e.shiftKey) return;
    if (e.target.closest('#beforeyoupost-root')) return;

    if (allowNextEnter) {
      allowNextEnter = false;
      return;
    }

    const inputEl = e.target;
    if (!isMessageInput(inputEl)) return;

    const text = getTextFromElement(inputEl);
    if (!text || text.length < 3) return;

    const result = detector.analyze(text);
    if (!result.shouldWarn) return;

    e.preventDefault();
    e.stopPropagation();
    e.stopImmediatePropagation();

    const pair = { input: inputEl, text };

    modal.show(result.reasons).then((action) => {
      if (action === 'post') {
        const sendBtn = findSendButtonForInput(inputEl);
        if (sendBtn) {
          triggerSend(sendBtn);
        } else {
          allowNextEnter = true;
          inputEl.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', code: 'Enter', keyCode: 13, which: 13, bubbles: true, cancelable: true }));
          inputEl.dispatchEvent(new KeyboardEvent('keypress', { key: 'Enter', code: 'Enter', keyCode: 13, which: 13, bubbles: true, cancelable: true }));
          inputEl.dispatchEvent(new KeyboardEvent('keyup', { key: 'Enter', code: 'Enter', keyCode: 13, which: 13, bubbles: true, cancelable: true }));
        }
      } else if (action === 'edit' && pair.input) {
        pair.input.focus();
        if (pair.input.tagName === 'TEXTAREA' || pair.input.tagName === 'INPUT') {
          pair.input.setSelectionRange(pair.input.value.length, pair.input.value.length);
        }
      }
    });
  }

  document.addEventListener('click', handleClick, true);
  document.addEventListener('keydown', handleKeydown, true);
})();
