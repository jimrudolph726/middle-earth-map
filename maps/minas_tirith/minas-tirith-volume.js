document.addEventListener('atlas:mapready', ({ detail: { sidebar } }) => {
  if (!sidebar) return;

  const frontispiece = document.getElementById('frontispiece');
  frontispiece.querySelector('[data-frontispiece-action="map"]').addEventListener('click', () => sidebar.close());
  frontispiece.querySelectorAll('[data-atlas-pane]').forEach((button) => {
    button.addEventListener('click', () => sidebar.open(button.dataset.atlasPane));
  });

  window.AtlasVolumeIntroduction.connectSidebar({ sidebar });
}, { once: true });
