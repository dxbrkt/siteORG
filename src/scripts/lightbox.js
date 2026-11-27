export function initLightbox() {
  const dialog = document.getElementById('lightbox');
  const caption = document.getElementById('lightboxCaption');
  const closeButton = document.getElementById('lightboxClose');
  const previous = document.getElementById('lightboxPrev');
  const next = document.getElementById('lightboxNext');
  const triggers = [...document.querySelectorAll('.js-lightbox-item')];

  if (!(dialog instanceof HTMLDialogElement) || !caption || !triggers.length)
    return;

  let items = [];
  let index = 0;
  let opener;
  let originalOverflow;
  const image = new Image();
  image.className = 'lightbox__img';
  image.decoding = 'async';
  const imageSource = (trigger) =>
    trigger.dataset.src || trigger.getAttribute('href');

  function showImage(nextIndex) {
    index = (nextIndex + items.length) % items.length;
    const item = items[index];
    const description = item.dataset.caption ?? '';
    image.alt = description;
    image.src = imageSource(item);
    caption.textContent = description;
  }

  triggers.forEach((trigger) => {
    trigger.addEventListener('click', (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
        return;
      const source = imageSource(trigger);
      if (!source) return;

      const seen = new Set();
      items = triggers.filter((item) => {
        const src = imageSource(item);
        if (!src || seen.has(src) || item.closest('[hidden]')) return false;
        seen.add(src);
        return true;
      });

      const selectedIndex = items.findIndex(
        (item) => imageSource(item) === source,
      );
      if (selectedIndex < 0) return;
      event.preventDefault();
      opener = trigger;
      showImage(selectedIndex);
      caption.before(image);
      originalOverflow = document.body.style.overflow;
      dialog.showModal();
      closeButton?.focus();
      document.body.style.overflow = 'hidden';
    });
  });

  closeButton?.addEventListener('click', () => dialog.close());
  previous?.addEventListener('click', () => showImage(index - 1));
  next?.addEventListener('click', () => showImage(index + 1));

  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });

  dialog.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      showImage(index + (event.key === 'ArrowLeft' ? -1 : 1));
    }
  });

  dialog.addEventListener('close', () => {
    image.remove();
    image.removeAttribute('src');
    document.body.style.overflow = originalOverflow;
    opener?.focus();
  });
}
