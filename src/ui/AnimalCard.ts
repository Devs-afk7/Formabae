import type { AnimalDef } from '../data/animals';
import { ABILITY_INFO } from '../core/Abilities';
import { audio } from '../audio/AudioManager';

export type AnimalAction = 'pet' | 'feed' | 'play' | 'fact' | 'walk' | 'endWalk' | 'choose';

function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls?: string, text?: string) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
}

/**
 * A storybook card for meeting one animal: who they are, their gift,
 * and gentle things to do together. No scores, no timers.
 */
export class AnimalCard {
  private wrap: HTMLElement;
  private open = false;

  constructor(root: HTMLElement) {
    this.wrap = el('div', 'animal-card-wrap');
    this.wrap.hidden = true;
    this.wrap.addEventListener('pointerdown', (e) => e.stopPropagation());
    root.append(this.wrap);
  }

  get isOpen() {
    return this.open;
  }

  show(
    a: AnimalDef,
    opts: { chosenId: string | null; locked: boolean; walking: boolean },
    onAction: (act: AnimalAction) => Promise<string | null>,
  ): Promise<void> {
    this.open = true;
    document.querySelector<HTMLElement>('.near-prompt')?.setAttribute('hidden', '');
    this.wrap.innerHTML = '';
    const card = el('div', 'animal-card');
    card.setAttribute('role', 'dialog');
    card.setAttribute('aria-label', `${a.name} the ${a.speciesName}`);
    const head = el('div', 'ac-head');
    head.append(el('div', 'ac-name', a.name), el('div', 'ac-species', a.speciesName));
    const pers = el('p', 'ac-personality', a.personality);
    const ab = ABILITY_INFO[a.ability];
    const gift = el('div', 'ac-gift');
    gift.append(el('span', 'ac-gift-label', 'Gift'), el('span', 'ac-gift-name', ab.name), el('span', 'ac-gift-desc', ab.desc));
    const reaction = el('p', 'ac-reaction');
    reaction.setAttribute('aria-live', 'polite');
    const btns = el('div', 'ac-btns');
    card.append(head, pers, gift, reaction, btns);
    this.wrap.append(card);
    this.wrap.hidden = false;

    return new Promise((resolve) => {
      const close = () => {
        this.wrap.hidden = true;
        this.open = false;
        window.removeEventListener('keydown', onKey, true);
        resolve();
      };
      const onKey = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          e.stopImmediatePropagation();
          close();
        }
      };
      window.addEventListener('keydown', onKey, true);
      let busy = false;
      const add = (label: string, act: AnimalAction | 'close', cls = 'ac-btn') => {
        const b = el('button', cls, label);
        b.onclick = async () => {
          if (busy) return;
          audio.tap();
          if (act === 'close') return close();
          busy = true;
          const text = await onAction(act);
          busy = false;
          if (text) reaction.textContent = text;
          if (act === 'walk' || act === 'endWalk' || act === 'choose') close();
        };
        btns.append(b);
        return b;
      };
      add('Pet', 'pet');
      add('Feed', 'feed');
      add('Play', 'play');
      add('A little fact', 'fact');
      if (opts.walking) add('End our little walk', 'endWalk');
      else add('Go for a little walk', 'walk');
      if (opts.chosenId === a.id) {
        const b = add(`${a.name} is travelling with you`, 'close', 'ac-btn ac-chosen');
        b.disabled = true;
      } else if (!opts.locked) {
        add(opts.chosenId ? `Choose ${a.name} instead` : `Ask ${a.name} to come along`, 'choose', 'ac-btn ac-primary');
      }
      add('Close', 'close', 'ac-btn ac-close');
    });
  }
}

/** Bottom-right badge: the companion's name and their gift as a button. */
export class CompanionBadge {
  private el: HTMLButtonElement;
  onUse: () => void = () => {};

  constructor(root: HTMLElement) {
    this.el = el('button', 'companion-badge') as HTMLButtonElement;
    this.el.hidden = true;
    this.el.addEventListener('pointerdown', (e) => e.stopPropagation());
    this.el.onclick = () => this.onUse();
    root.append(this.el);
  }

  set(a: AnimalDef | null) {
    if (!a) {
      this.el.hidden = true;
      return;
    }
    const ab = ABILITY_INFO[a.ability];
    this.el.innerHTML = '';
    this.el.append(el('span', 'cb-name', a.name), el('span', 'cb-verb', `${ab.verb} · ${ab.name}`));
    this.el.setAttribute('aria-label', `${a.name}: use ${ab.name} (Q)`);
    this.el.hidden = false;
  }

  sensing(on: boolean) {
    this.el.classList.toggle('sense', on);
  }

  setHidden(h: boolean) {
    this.el.classList.toggle('faded', h);
  }
}
