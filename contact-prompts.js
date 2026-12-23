/* Email and Call buttons open a small panel, so they work even when the
   visitor has no mail or phone app set up. Without this script the links
   still behave as ordinary mailto: and tel: links. */
(function () {
  if (!window.HTMLDialogElement) return;
  var dialog, opener;

  function parseMail(href) {
    var parts = href.slice(7).split('?'), mail = { to: decodeURIComponent(parts[0]), subject: '', body: '' };
    (parts[1] || '').split('&').forEach(function (pair) {
      var i = pair.indexOf('=');
      if (i > 0) mail[pair.slice(0, i).toLowerCase()] = decodeURIComponent(pair.slice(i + 1));
    });
    return mail;
  }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function action(text, href, primary, newTab) {
    var a = el('a', 'consult-btn' + (primary ? '' : ' consult-btn-alt'), text);
    a.href = href;
    if (newTab) { a.target = '_blank'; a.rel = 'noopener noreferrer'; }
    a.addEventListener('click', function () { setTimeout(function () { dialog.close(); }, 0); });
    return a;
  }

  function copyButton(label, value, valueNode, status) {
    var b = el('button', 'consult-btn consult-btn-alt', label);
    b.type = 'button';
    b.addEventListener('click', function () {
      function failed() {
        getSelection().selectAllChildren(valueNode);
        status.textContent = 'Could not copy automatically. It is selected above, ready for you to copy.';
      }
      if (!navigator.clipboard) return failed();
      navigator.clipboard.writeText(value).then(function () { status.textContent = 'Copied.'; }, failed);
    });
    return b;
  }

  function open(link) {
    var href = link.getAttribute('href'), isMail = href.indexOf('mailto:') === 0;
    if (!dialog) {
      dialog = el('dialog', 'prompt-panel');
      dialog.setAttribute('aria-labelledby', 'prompt-title');
      dialog.addEventListener('click', function (e) { if (e.target === dialog) dialog.close(); });
      dialog.addEventListener('close', function () { if (opener) opener.focus({ preventScroll: true }); });
      document.body.appendChild(dialog);
    }
    opener = link;
    var box = el('div', 'prompt-box'), title = el('h2', '', isMail ? 'Send an email' : 'Call');
    var value = el('p', 'prompt-value'), status = el('p', 'prompt-status'), close = el('button', 'prompt-close', 'Close');
    title.id = 'prompt-title';
    status.setAttribute('role', 'status');
    close.type = 'button';
    close.addEventListener('click', function () { dialog.close(); });
    box.append(title, value);
    if (isMail) {
      var mail = parseMail(href), q = encodeURIComponent;
      value.textContent = mail.to;
      if (mail.subject) box.append(el('p', 'prompt-subject', 'Subject: ' + mail.subject));
      box.append(
        action('Open Gmail', 'https://mail.google.com/mail/?view=cm&fs=1&to=' + q(mail.to) + '&su=' + q(mail.subject) + '&body=' + q(mail.body), true, true),
        action('Open Outlook.com', 'https://outlook.live.com/mail/0/deeplink/compose?to=' + q(mail.to) + '&subject=' + q(mail.subject) + '&body=' + q(mail.body), false, true),
        action('Use my email app', href, false, false),
        copyButton('Copy the address', mail.to, value, status));
    } else {
      value.textContent = '(312) 612-0352';
      box.append(action('Call from this device', href, true, false), copyButton('Copy the number', value.textContent, value, status));
    }
    box.append(status, close);
    dialog.replaceChildren(box);
    dialog.showModal();
  }

  document.addEventListener('click', function (e) {
    if (e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    var link = e.target.closest && e.target.closest('a[href^="mailto:"], a[href="tel:+13126120352"]');
    if (!link || link.closest('.prompt-panel')) return;
    /* Phones dial straight away. 988 and 911 are never intercepted. */
    if (link.protocol === 'tel:' && !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    e.preventDefault();
    e.stopPropagation();
    open(link);
  }, true);
})();
