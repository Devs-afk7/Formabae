import { session } from '../core/Session';
import { phaseOf, type DayPhase } from '../core/WorldClock';

type Speaker = 'cosmica' | 'neilu' | 'narration';
export interface Line {
  speaker: Speaker;
  text: string;
  expr?: string;
}

const NAMES: Record<Speaker, string> = { cosmica: 'Cosmica', neilu: 'Neilu', narration: '' };

const PHASE_LABEL: Record<DayPhase, string> = {
  dawn: 'Dawn',
  morning: 'Morning',
  afternoon: 'Afternoon',
  golden: 'Golden hour',
  sunset: 'Sunset',
  evening: 'Evening',
  night: 'Night',
};

function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls?: string, text?: string) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
}

const SUN = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.2" fill="currentColor"/><g stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M12 2.5v2.4M12 19.1v2.4M2.5 12h2.4M19.1 12h2.4M5.3 5.3l1.7 1.7M17 17l1.7 1.7M5.3 18.7 7 17M17 7l1.7-1.7"/></g></svg>';
const MOON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15.5 3.5a8.5 8.5 0 1 0 5 14.6A7 7 0 0 1 15.5 3.5z" fill="currentColor"/></svg>';
const GEAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 8.6a3.4 3.4 0 1 0 0 6.8 3.4 3.4 0 0 0 0-6.8zm8.3 4.6-.1-2.4 2-1.6-2-3.4-2.4.8a8 8 0 0 0-2.1-1.2L15.2 3h-4l-.5 2.5c-.8.3-1.5.7-2.1 1.2l-2.4-.8-2 3.4 2 1.6a7.6 7.6 0 0 0 0 2.4l-2 1.6 2 3.4 2.4-.8c.6.5 1.3.9 2.1 1.2l.5 2.5h4l.5-2.5c.8-.3 1.5-.7 2.1-1.2l2.4.8 2-3.4z"/></svg>';

/** The low-stimulation DOM layer on top of the game canvas. */
class Hud {
  private root!: HTMLElement;
  private dialogue!: HTMLElement;
  private dlgName!: HTMLElement;
  private dlgText!: HTMLElement;
  private prompt!: HTMLElement;
  private clock!: HTMLElement;
  private clockIcon!: HTMLElement;
  private clockLabel!: HTMLElement;
  private settings!: HTMLElement;
  private toastEl!: HTMLElement;
  private advance: (() => void) | null = null;
  private typing: number | null = null;

  mount() {
    this.root = document.getElementById('ui-root')!;
    this.root.innerHTML = '';

    const top = el('div', 'hud-top');
    this.clock = el('div', 'pill clock');
    this.clockIcon = el('span', 'clock-icon');
    this.clockLabel = el('span', 'clock-label');
    this.clock.append(this.clockIcon, this.clockLabel);
    const gear = el('button', 'icon-btn');
    gear.innerHTML = GEAR;
    gear.setAttribute('aria-label', 'Settings');
    gear.onclick = () => this.toggleSettings(true);
    top.append(this.clock, gear);

    this.prompt = el('button', 'near-prompt');
    this.prompt.hidden = true;
    this.prompt.onclick = () => session.bus.emit('requestInteract', {});

    this.dialogue = el('div', 'dialogue');
    this.dialogue.setAttribute('role', 'dialog');
    this.dialogue.setAttribute('aria-live', 'polite');
    this.dlgName = el('div', 'dlg-name');
    this.dlgText = el('div', 'dlg-text');
    const more = el('div', 'dlg-more', 'tap to continue');
    this.dialogue.append(this.dlgName, this.dlgText, more);
    this.dialogue.hidden = true;
    this.dialogue.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      this.next();
    });
    window.addEventListener('keydown', (e) => {
      if (!this.dialogue.hidden && (e.key === ' ' || e.key === 'Enter' || e.key.toLowerCase() === 'e')) {
        e.preventDefault();
        e.stopImmediatePropagation();
        this.next();
      }
      if (e.key === 'Escape') this.toggleSettings(false);
    }, true);

    this.toastEl = el('div', 'toast');
    this.settings = this.buildSettings();
    this.root.append(top, this.prompt, this.dialogue, this.toastEl, this.settings);

    session.bus.on('hourChanged', ({ hour }) => this.updateClock(hour));
    session.bus.on('nearInteractable', ({ id, label }) => {
      if (id && this.dialogue.hidden) {
        this.prompt.textContent = label ?? 'Look';
        this.prompt.hidden = false;
      } else this.prompt.hidden = true;
    });
    session.bus.on('regionEntered', ({ name }) => this.toast(name));
    this.applySettings();
    this.updateClock(session.state.world.hour);
  }

  private updateClock(hour: number) {
    const ph = phaseOf(hour);
    const night = ph === 'night' || ph === 'evening';
    this.clockIcon.innerHTML = night ? MOON : SUN;
    this.clockLabel.textContent = PHASE_LABEL[ph];
    this.clock.dataset.phase = ph;
  }

  toast(text: string, ms = 3200) {
    this.toastEl.textContent = text;
    this.toastEl.classList.add('show');
    window.setTimeout(() => this.toastEl.classList.remove('show'), ms);
  }

  /** Show a sequence of lines; calls onLine as each appears and onDone at the end. */
  showSequence(lines: Line[], onLine: (l: Line) => void, onDone: () => void) {
    let i = 0;
    this.prompt.hidden = true;
    const show = () => {
      if (i >= lines.length) {
        this.dialogue.hidden = true;
        this.advance = null;
        onDone();
        return;
      }
      const l = lines[i++];
      onLine(l);
      this.dialogue.dataset.speaker = l.speaker;
      this.dlgName.textContent = NAMES[l.speaker];
      this.typeText(l.text);
    };
    this.advance = show;
    this.dialogue.hidden = false;
    show();
  }

  private typeText(text: string) {
    if (this.typing) window.clearInterval(this.typing);
    const instant = session.state.settings.reducedMotion;
    if (instant) {
      this.dlgText.textContent = text;
      this.typing = null;
      return;
    }
    let n = 0;
    this.dlgText.textContent = '';
    this.typing = window.setInterval(() => {
      n += 2;
      this.dlgText.textContent = text.slice(0, n);
      if (n >= text.length && this.typing) {
        window.clearInterval(this.typing);
        this.typing = null;
      }
    }, 22);
    this.dlgText.dataset.full = text;
  }

  private next() {
    if (this.typing) {
      window.clearInterval(this.typing);
      this.typing = null;
      this.dlgText.textContent = this.dlgText.dataset.full ?? this.dlgText.textContent;
      return;
    }
    this.advance?.();
  }

  get dialogueOpen() {
    return !this.dialogue.hidden;
  }

  private buildSettings() {
    const wrap = el('div', 'modal-wrap');
    wrap.hidden = true;
    const card = el('div', 'modal');
    card.setAttribute('role', 'dialog');
    card.setAttribute('aria-label', 'Settings');
    const h = el('h2', '', 'Settings');
    const s = session.state.settings;

    const toggle = (label: string, get: () => boolean, set: (v: boolean) => void) => {
      const row = el('label', 'row');
      const span = el('span', '', label);
      const input = el('input') as HTMLInputElement;
      input.type = 'checkbox';
      input.checked = get();
      input.onchange = () => {
        set(input.checked);
        this.applySettings();
        session.saveNow();
      };
      row.append(span, input);
      return row;
    };
    const slider = (label: string, min: number, max: number, step: number, get: () => number, set: (v: number) => void) => {
      const row = el('label', 'row');
      const span = el('span', '', label);
      const input = el('input') as HTMLInputElement;
      input.type = 'range';
      input.min = String(min);
      input.max = String(max);
      input.step = String(step);
      input.value = String(get());
      input.oninput = () => {
        set(parseFloat(input.value));
        this.applySettings();
      };
      input.onchange = () => session.saveNow();
      row.append(span, input);
      return row;
    };

    const timeRow = el('div', 'row');
    timeRow.append(el('span', '', 'Time of day'));
    const btns = el('div', 'seg');
    for (const [lbl, hr] of [['Dawn', 6], ['Day', 12], ['Golden', 17.4], ['Night', 22.5]] as [string, number][]) {
      const b = el('button', 'chip', lbl);
      b.onclick = () => {
        session.state.world.hour = hr;
        session.markDirty();
      };
      btns.append(b);
    }
    timeRow.append(btns);

    const reset = el('button', 'text-btn danger', 'Start the journey over');
    reset.onclick = () => {
      if (window.confirm('Start over from the very beginning? Your current journey will be forgotten.')) {
        session.reset();
        window.location.reload();
      }
    };
    const close = el('button', 'primary-btn', 'Back to the journey');
    close.onclick = () => this.toggleSettings(false);

    card.append(
      h,
      toggle('Reduce motion', () => s.reducedMotion, (v) => (session.state.settings.reducedMotion = v)),
      toggle('Let time flow', () => s.timeFlows, (v) => (session.state.settings.timeFlows = v)),
      slider('Text size', 0.9, 1.4, 0.05, () => s.textScale, (v) => (session.state.settings.textScale = v)),
      timeRow,
      close,
      reset,
    );
    wrap.append(card);
    wrap.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      if (e.target === wrap) this.toggleSettings(false);
    });
    return wrap;
  }

  toggleSettings(open: boolean) {
    this.settings.hidden = !open;
  }

  applySettings() {
    const s = session.state.settings;
    document.documentElement.style.setProperty('--text-scale', String(s.textScale));
    document.documentElement.classList.toggle('reduced-motion', s.reducedMotion);
  }
}

export const ui = new Hud();
