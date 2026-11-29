/** The `<div id="root">` each page's HTML provides for React to render into. */
export function rootElement(): HTMLElement {
  const el = document.getElementById('root');
  if (!el) throw new Error('The page is missing its <div id="root"> element');
  return el;
}
