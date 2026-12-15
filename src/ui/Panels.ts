import { ITEMS } from '../data/items';
import { audio } from '../audio/AudioManager';
import { session } from '../core/Session';

function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls?: string, text?: string) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
}

const BAG_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M9 6V5a3 3 0 0 1 6 0v1h3.2a1 1 0 0 1 1 .9l1.3 12.6A2 2 0 0 1 18.5 22h-13a2 2 0 0 1-2-2.5L4.8 6.9a1 1 0 0 1 1-.9zm2 0h2V5a1 1 0 0 0-2 0zM8 10a1 1 0 0 0 2 0V9H8zm6 0a1 1 0 0 0 2 0V9h-2z"/></svg>';

/** The bag: what they carry, with "use" for tools. */
export class BagPanel {
  readonly button: HTMLButtonElement;
  private wrap: HTMLElement;
  /** returns the label for a tool's action button, or null if unusable right now */
  toolAction: (use: string) => string | null = () => null;
  onUse: (use: string) => void = () => {};

  constructor(root: HTMLElement, hudTop: HTMLElement) {
    this.button = el('button', 'icon-btn') as HTMLButtonElement;
    this.button.innerHTML = BAG_ICON;
    this.button.setAttribute('aria-label', 'Bag (B)');
    this.button.onclick = () => this.toggle();
    hudTop.insertBefore(this.button, hudTop.lastChild);
    this.wrap = el('div', 'modal-wrap');
    this.wrap.hidden = true;
    this.wrap.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      if (e.target === this.wrap) this.close();
    });
    root.append(this.wrap);
  }

  get isOpen() {
    return !this.wrap.hidden;
  }

  close() {
    this.wrap.hidden = true;
  }

  toggle() {
    if (this.isOpen) return this.close();
    this.render(session.state.inventory);
  }

  render(inv: Record<string, number>) {
    this.wrap.innerHTML = '';
    const card = el('div', 'modal bag');
    card.setAttribute('role', 'dialog');
    card.setAttribute('aria-label', 'Bag');
    card.append(el('h2', '', 'Bag'));
    const groups: [string, string][] = [['tool', 'Things to use'], ['clue', 'Curious finds'], ['keepsake', 'Keepsakes']];
    for (const [kind, title] of groups) {
      const ids = Object.keys(inv).filter((id) => (inv[id] ?? 0) > 0 && ITEMS[id]?.kind === kind);
      const extra = kind === 'tool' ? Object.keys(ITEMS).filter((id) => ITEMS[id].kind === 'tool' && !ids.includes(id) && this.toolAction(ITEMS[id].use!) !== null) : [];
      const all = [...ids, ...extra];
      if (!all.length) continue;
      card.append(el('h3', 'bag-h', title));
      for (const id of all) {
        const it = ITEMS[id];
        const row = el('div', 'bag-row');
        const txt = el('div', 'bag-txt');
        txt.append(el('div', 'bag-name', it.name), el('div', 'bag-desc', it.desc));
        row.append(txt);
        if (it.use) {
          const label = this.toolAction(it.use);
          if (label) {
            const b = el('button', 'ac-btn ac-primary', label);
            b.onclick = () => {
              audio.tap();
              this.close();
              this.onUse(it.use!);
            };
            row.append(b);
          }
        }
        card.append(row);
      }
    }
    const close = el('button', 'primary-btn', 'Close');
    close.onclick = () => this.close();
    card.append(close);
    this.wrap.append(card);
    this.wrap.hidden = false;
  }
}

/** Bottom bar shown while choosing where to put chairs / camp. */
export class PlacementBar {
  private el: HTMLElement;
  private msg: HTMLElement;
  private confirmBtn: HTMLButtonElement;
  onConfirm: () => void = () => {};
  onCancel: () => void = () => {};

  constructor(root: HTMLElement) {
    this.el = el('div', 'placement-bar');
    this.el.hidden = true;
    this.el.addEventListener('pointerdown', (e) => e.stopPropagation());
    this.msg = el('div', 'pb-msg');
    this.confirmBtn = el('button', 'ac-btn ac-primary', 'Put them here') as HTMLButtonElement;
    this.confirmBtn.onclick = () => this.onConfirm();
    const cancel = el('button', 'ac-btn', 'Cancel');
    cancel.onclick = () => this.onCancel();
    const btns = el('div', 'pb-btns');
    btns.append(this.confirmBtn, cancel);
    this.el.append(this.msg, btns);
    root.append(this.el);
  }

  show(confirmLabel: string) {
    this.confirmBtn.textContent = confirmLabel;
    this.el.hidden = false;
  }

  hide() {
    this.el.hidden = true;
  }

  get visible() {
    return !this.el.hidden;
  }

  set(message: string, valid: boolean) {
    this.msg.textContent = message;
    this.msg.classList.toggle('bad', !valid);
    this.confirmBtn.disabled = !valid;
  }
}

/** A small vertical menu of gentle choices (sitting, camping). */
export class ActionMenu {
  private el: HTMLElement;
  constructor(root: HTMLElement) {
    this.el = el('div', 'action-menu');
    this.el.hidden = true;
    this.el.addEventListener('pointerdown', (e) => e.stopPropagation());
    root.append(this.el);
  }

  get visible() {
    return !this.el.hidden;
  }

  /** Resolve with the chosen id. */
  ask(title: string, options: { id: string; label: string }[]): Promise<string> {
    this.el.innerHTML = '';
    this.el.append(el('div', 'am-title', title));
    return new Promise((resolve) => {
      options.forEach((o, i) => {
        const b = el('button', 'am-btn', o.label);
        b.dataset.key = String(i + 1);
        b.onclick = () => {
          audio.tap();
          this.el.hidden = true;
          window.removeEventListener('keydown', onKey, true);
          resolve(o.id);
        };
        this.el.append(b);
      });
      const onKey = (e: KeyboardEvent) => {
        const n = parseInt(e.key, 10);
        if (n >= 1 && n <= options.length) {
          e.stopImmediatePropagation();
          (this.el.children[n] as HTMLButtonElement)?.click();
        }
      };
      window.addEventListener('keydown', onKey, true);
      this.el.hidden = false;
    });
  }

  hide() {
    this.el.hidden = true;
  }
}
