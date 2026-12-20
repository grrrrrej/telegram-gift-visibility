'use strict';
// Stable IDs represent individual gifts, even when two share the same sticker.
class GiftVisibility {
  constructor(ids, store) {
    this.ids = [...ids];
    this.known = new Set(ids);
    this.store = store;
    this.selected = new Set();
    this.hidden = new Set();
    this.key = 'gift-demo:bogdation:v1';
    this.editing = false;
    this.guest = false;
    try {
      const old = JSON.parse(store.getItem(this.key) || '[]');
      this.hidden = new Set(old.filter(id => this.known.has(id)));
    } catch { this.storageError = true; }
  }
  visible() { return this.guest ? this.ids.filter(id => !this.hidden.has(id)) : this.ids; }
  finish() { this.selected.clear(); this.editing = false; }
  preview(value) { this.finish(); this.guest = value; }
  toggle(id) {
    if (this.guest || !this.known.has(id)) return;
    this.editing = true;
    if (this.selected.has(id)) this.selected.delete(id);
    else this.selected.add(id);
  }
  selectAll() {
    if (this.guest) return;
    this.editing = true;
    this.selected = new Set(this.ids);
  }
  action() {
    if (!this.selected.size || this.guest) return null;
    // Mixed selection: hide only the gifts that are still public.
    for (const id of this.selected) if (!this.hidden.has(id)) return 'Hide';
    return 'Show';
  }
  apply() {
    const action = this.action();
    if (!action) return null;
    const hide = action === 'Hide';
    const changed = new Set();
    for (const id of this.selected) {
      if (hide === this.hidden.has(id)) continue;
      changed.add(id);
      if (hide) this.hidden.add(id); else this.hidden.delete(id);
    }
    try {
      this.store.setItem(this.key, JSON.stringify([...this.hidden]));
      this.storageError = false;
    } catch { this.storageError = true; }
    this.finish();
    return {action, changed};
  }
}
if (typeof module !== 'undefined') module.exports = GiftVisibility;
