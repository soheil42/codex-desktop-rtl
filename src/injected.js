export const injectedScript = String.raw`(() => {
  if (window.__codexSmartRtlInstalled) return;
  window.__codexSmartRtlInstalled = true;

  const RTL = /[\u0590-\u08FF\uFB1D-\uFDFF\uFE70-\uFEFC]/;
  const LTR = /[A-Za-z\u00C0-\u02AF]/;
  const SKIP = 'pre, code, kbd, samp, svg, canvas, nav, aside, [class*="sidebar" i], [data-codex-rtl-ignore]';
  const EDITABLE = 'textarea, input:not([type]), input[type="text"], input[type="search"], [contenteditable="true"], [role="textbox"]';

  function direction(text) {
    for (const char of text || '') {
      if (RTL.test(char)) return 'rtl';
      if (LTR.test(char)) return 'ltr';
    }
    return 'auto';
  }

  // Direction from the first strong character, ignoring text that lives inside
  // code blocks. A Persian comment inside code must not flip the whole block.
  function strongDirection(element) {
    const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT, {
      acceptNode: node => node.parentElement && node.parentElement.closest(IGNORE_TEXT)
        ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT
    });
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const dir = direction(node.nodeValue);
      if (dir !== 'auto') return dir;
    }
    return 'auto';
  }

  const CODE = 'pre, code, [class*="hljs" i], [class*="language-" i], [class*="code-block" i], [class*="codeblock" i]';
  const IGNORE_TEXT = CODE + ', kbd, samp';

  // A code block is a <pre>/<code> element or a wrapper the app tags with a
  // code-ish class. Kept selector-only (no getComputedStyle) so it stays cheap
  // enough to run on every keystroke without janking the editor.
  function isCode(element) {
    return element.tagName === 'PRE' || element.tagName === 'CODE' || element.matches(CODE);
  }

  function forceLtr(element) {
    element.setAttribute('dir', 'ltr');
    element.style.textAlign = 'left';
  }

  function apply(element) {
    if (!(element instanceof HTMLElement) || element.closest(SKIP)) return;
    // Never rewrite nodes *inside* an editor. Editors like ProseMirror manage
    // their own DOM and revert foreign attributes, which turns our mutation
    // observer into an infinite loop. Only the editor's own root is handled,
    // driven by the input/focusin listeners below.
    const host = element.closest(EDITABLE);
    if (host && host !== element) return;
    if (isCode(element)) { forceLtr(element); return; }
    const editable = element.matches(EDITABLE);
    const dir = editable
      ? direction('value' in element ? element.value : element.innerText)
      : strongDirection(element);
    element.setAttribute('dir', dir);
    if (dir === 'rtl') {
      element.style.textAlign = 'right';
      // Persian comments inside a code block would otherwise flip the whole
      // block to RTL; pin any code descendants back to LTR.
      element.querySelectorAll(CODE).forEach(el => { if (isCode(el)) forceLtr(el); });
    } else if (editable) {
      element.style.textAlign = '';
    }
  }

  function scan(root) {
    if (!(root instanceof Element || root instanceof Document)) return;
    if (root instanceof Element) apply(root);
    root.querySelectorAll(EDITABLE + ', [data-message-author-role], article, .markdown, [class*="message"], ' + CODE).forEach(apply);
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
pre, code, kbd, samp {
  direction: ltr !important;
  text-align: left !important;
  unicode-bidi: isolate;
}
/* Force code blocks (and everything inside them) back to LTR, even when a
   surrounding RTL container has flipped direction/alignment onto them. */
[dir="rtl"] pre, [dir="rtl"] pre *,
[dir="rtl"] code, [dir="rtl"] code *,
[dir="rtl"] [class*="hljs" i], [dir="rtl"] [class*="hljs" i] *,
[dir="rtl"] [class*="language-" i], [dir="rtl"] [class*="language-" i] *,
[dir="rtl"] [class*="code-block" i], [dir="rtl"] [class*="code-block" i] *,
[dir="rtl"] [class*="codeblock" i], [dir="rtl"] [class*="codeblock" i] * {
  direction: ltr !important;
  text-align: left !important;
}
/* Un-mirror the code-block wrapper (header row, copy button, gutters). */
[dir="rtl"] :has(> pre), [dir="rtl"] :has(> code:only-child),
[dir="rtl"] pre:has(*), [dir="rtl"] [class*="code-block" i], [dir="rtl"] [class*="codeblock" i] {
  direction: ltr !important;
  text-align: left !important;
}
`;
