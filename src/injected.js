export const injectedScript = String.raw`(() => {
  if (window.__codexSmartRtlInstalled) return;
  window.__codexSmartRtlInstalled = true;

  const RTL = /[\u0590-\u08FF\uFB1D-\uFDFF\uFE70-\uFEFC]/;
  const LTR = /[A-Za-z\u00C0-\u02AF]/;
  const SKIP = 'pre, code, kbd, samp, svg, canvas, [data-codex-rtl-ignore]';
  const EDITABLE = 'textarea, input:not([type]), input[type="text"], input[type="search"], [contenteditable="true"], [role="textbox"]';

  function direction(text) {
    for (const char of text || '') {
      if (RTL.test(char)) return 'rtl';
      if (LTR.test(char)) return 'ltr';
    }
    return 'auto';
  }

  function apply(element) {
    if (!(element instanceof HTMLElement) || element.closest(SKIP)) return;
    const editable = element.matches(EDITABLE);
    const text = editable && 'value' in element ? element.value : element.innerText;
    const dir = direction(text);
    element.setAttribute('dir', dir);
    if (dir === 'rtl') element.style.textAlign = 'right';
    else if (editable) element.style.textAlign = '';
  }

  function scan(root) {
    if (!(root instanceof Element || root instanceof Document)) return;
    if (root instanceof Element) apply(root);
    root.querySelectorAll(EDITABLE + ', [data-message-author-role], article, .markdown, [class*="message"]').forEach(apply);
  }

  document.addEventListener('input', event => apply(event.target), true);
  document.addEventListener('focusin', event => apply(event.target), true);
  new MutationObserver(records => {
    for (const record of records) {
      if (record.type === 'characterData') apply(record.target.parentElement);
      else for (const node of record.addedNodes) scan(node);
    }
  }).observe(document.documentElement, { subtree: true, childList: true, characterData: true });
  scan(document);
})();`;

export const injectedCss = String.raw`
html { text-rendering: optimizeLegibility; }
[dir="rtl"] { direction: rtl; unicode-bidi: plaintext; }
textarea[dir="rtl"], input[dir="rtl"], [contenteditable="true"][dir="rtl"], [role="textbox"][dir="rtl"] {
  direction: rtl !important;
  text-align: right !important;
  unicode-bidi: plaintext;
}
[dir="rtl"] pre, [dir="rtl"] code, pre, code, kbd, samp {
  direction: ltr !important;
  text-align: left !important;
  unicode-bidi: isolate;
}
`;
