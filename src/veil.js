// Moving between this site and the home page. The two are different origins, so the browser cannot
// carry one page into the other. Instead both rest on the home page's plane: this page fades onto
// it before leaving, and arrives on it before the sky comes in. The veil is the data-veil attribute
// on <html>; the stylesheet does the rest, and index.html sets and clears it on arrival.

const LEAVE_MS = 170;

export function leaveTo(href) {
  const root = document.documentElement;
  root.dataset.veil = '';
  setTimeout(() => location.assign(href), LEAVE_MS);
  // If the visit is cancelled, the page comes back.
  setTimeout(() => root.removeAttribute('data-veil'), 3000);
}

// Returning with the browser's back button restores this page as it was left: veiled.
export function unveilOnReturn() {
  addEventListener('pageshow', (event) => {
    if (event.persisted) document.documentElement.removeAttribute('data-veil');
  });
}
