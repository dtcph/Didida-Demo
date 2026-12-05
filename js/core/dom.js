/* ==========================================================================
   Dom – kleine Helfer für Elemente und <template>-Bausteine aus index.html
   ========================================================================== */
const Dom = {
  byId(id) {
    return document.getElementById(id);
  },

  // Klont ein <template>. Ein einzelnes Wurzelelement wird direkt zurückgegeben,
  // mehrere (z. B. tpl-alert) als DocumentFragment.
  fromTemplate(id) {
    const frag = document.getElementById(id).content.cloneNode(true);
    return frag.children.length === 1 ? frag.firstElementChild : frag;
  },

  // Setzt Inhalte: data-slot="name" → Text, data-html="name" → HTML
  fill(root, data) {
    for (const [name, value] of Object.entries(data)) {
      root.querySelectorAll(`[data-slot="${name}"]`).forEach((el) => (el.textContent = value));
      root.querySelectorAll(`[data-html="${name}"]`).forEach((el) => (el.innerHTML = value));
      if (root.dataset && root.dataset.slot === name) root.textContent = value;
    }
    return root;
  },

  // Optionaler Teil eines Templates (data-part="name")
  part(root, name) {
    return root.querySelector(`[data-part="${name}"]`);
  },

  removePart(root, name) {
    const el = Dom.part(root, name);
    if (el) el.remove();
  },
};
