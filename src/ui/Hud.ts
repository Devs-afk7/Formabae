import { session } from '../core/Session';
import { phaseOf, type DayPhase } from '../core/WorldClock';
import { DialogueRunner, type Conversation, type DialogueNode, type Speaker } from '../core/Dialogue';
import { audio } from '../audio/AudioManager';
import { AnimalCard, CompanionBadge } from './AnimalCard';
import { BagPanel, PlacementBar, ActionMenu } from './Panels';

const NAMES: Record<Speaker, string> = { cosmica: 'Cosmica', neilu: 'Neilu', narration: '', companion: '' };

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
const TENT = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 3.2 2.6 19.5a1 1 0 0 0 .9 1.5h17a1 1 0 0 0 .9-1.5zM12 8l5.6 10H14l-2-4-2 4H6.4z"/></svg>';
const GEAR ='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 8.6a3.4 3.4 0 1 0 0 6.8 3.4 3.4 0 0 0 0-6.8zm8.3 4.6-.1-2.4 2-1.6-2-3.4-2.4.8a8 8 0 0 0-2.1-1.2L15.2 3h-4l-.5 2.5c-.8.3-1.5.7-2.1 1.2l-2.4-.8-2 3.4 2 1.6a7.6 7.6 0 0 0 0 2.4l-2 1.6 2 3.4 2.4-.8c.6.5 1.3.9 2.1 1.2l.5 2.5h4l.5-2.5c.8-.3 1.5-.7 2.1-1.2l2.4.8 2-3.4z"/></svg>';

export interface ConversationHooks {
  /** called every time a node appears, with its resolved text/expression */
  onNode?: (node: DialogueNode, text: string, expr: string | undefined) => void;
}

/** The low-stimulation DOM layer on top of the game canvas. */
class Hud {
  private root!: HTMLElement;
  private dialogue!: HTMLElement;
  private dlgName!: HTMLElement;
  private dlgText!: HTMLElement;
  private dlgChoices!: HTMLElement;
  private dlgMore!: HTMLElement;
  private prompt!: HTMLElement;
  private hudTop!: HTMLElement;
  private clock!: HTMLElement;
  private clockIcon!: HTMLElement;
  private clockLabel!: HTMLElement;
  private objective!: HTMLElement;
  private settings!: HTMLElement;
  private toastEl!: HTMLElement;
  private title!: HTMLElement;
  private fade!: HTMLElement;
  private advance: (() => void) | null = null;
  private typing: number | null = null;
  private choiceHandler: ((i: number) => void) | null = null;
  /** true while a cutscene owns the screen; hides world HUD */
  private cinematic = false;
  badge!: CompanionBadge;
  animalCard!: AnimalCard;
  bag!: BagPanel;
  placement!: PlacementBar;
  menu!: ActionMenu;
  campBtn!: HTMLElement;
  onCamp: () => void = () => {};
  private barkEl!: HTMLElement;
  private barkTimer: number | null = null;

  /** A short spoken line that floats up and fades; never blocks play. */
  bark(speaker: 'cosmica' | 'neilu', text: string, ms = 4200) {
    if (this.cinematic || !this.dialogue.hidden) return;
    this.barkEl.innerHTML = '';
    const b = el('b', '', NAMES[speaker]);
    this.barkEl.append(b, document.createTextNode(text));
    this.barkEl.classList.add('show');
    if (this.barkTimer) window.clearTimeout(this.barkTimer);
    this.barkTimer = window.setTimeout(() => this.barkEl.classList.remove('show'), ms);
  }

  mount() {
    this.root = document.getElementById('ui-root')!;
    this.root.innerHTML = '';

    this.hudTop = el('div', 'hud-top');
    this.clock = el('div', 'pill clock');
    this.clockIcon = el('span', 'clock-icon');
    this.clockLabel = el('span', 'clock-label');
    this.clock.append(this.clockIcon, this.clockLabel);
    const gear = el('button', 'icon-btn');
    gear.innerHTML = GEAR;
    gear.setAttribute('aria-label', 'Settings');
    gear.onclick = () => this.toggleSettings(true);
    this.hudTop.append(this.clock, gear);

    this.objective = el('div', 'objective');
    this.objective.hidden = true;

    this.prompt = el('button', 'near-prompt');
    this.prompt.hidden = true;
    this.prompt.onclick = () => session.bus.emit('requestInteract', {});

    this.dialogue = el('div', 'dialogue');
    this.dialogue.setAttribute('role', 'dialog');
    this.dialogue.setAttribute('aria-live', 'polite');
    this.dlgName = el('div', 'dlg-name');
    this.dlgText = el('div', 'dlg-text');
    this.dlgChoices = el('div', 'dlg-choices');
    this.dlgMore = el('div', 'dlg-more', 'tap to continue');
    this.dialogue.append(this.dlgName, this.dlgText, this.dlgChoices, this.dlgMore);
    this.dialogue.hidden = true;
    this.dialogue.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      if ((e.target as HTMLElement).closest('.choice')) return;
      this.next();
    });
    window.addEventListener('keydown', (e) => {
      if (!this.dialogue.hidden) {
        if (this.choiceHandler && /^[1-9]$/.test(e.key)) {
          e.preventDefault();
          e.stopImmediatePropagation();
          this.choiceHandler(parseInt(e.key, 10) - 1);
          return;
        }
        if (e.key === ' ' || e.key === 'Enter' || e.key.toLowerCase() === 'e') {
          e.preventDefault();
          e.stopImmediatePropagation();
          if (!this.choiceHandler) this.next();
        }
      }
      if (e.key === 'Escape') this.toggleSettings(false);
    }, true);

    this.toastEl = el('div', 'toast');
    this.fade = el('div', 'screen-fade');
    this.settings = this.buildSettings();
    this.title = el('div', 'title-screen');
    this.title.hidden = true;
    this.root.append(this.fade, this.hudTop, this.objective, this.prompt);
    this.badge = new CompanionBadge(this.root);
    this.animalCard = new AnimalCard(this.root);
    this.bag = new BagPanel(this.root, this.hudTop);
    this.campBtn = el('button', 'icon-btn camp-btn');
    this.campBtn.innerHTML = TENT;
    this.campBtn.setAttribute('aria-label', 'Set up our little camp (C)');
    this.campBtn.title = 'Set up our little camp';
    this.campBtn.onclick = () => this.onCamp();
    this.hudTop.insertBefore(this.campBtn, this.hudTop.lastChild);
    this.barkEl = el('div', 'bark');
    this.root.append(this.barkEl);
    this.placement = new PlacementBar(this.root);
    this.menu = new ActionMenu(this.root);
    this.root.append(this.dialogue, this.toastEl, this.title, this.settings);

    session.bus.on('hourChanged', ({ hour }) => {
      this.updateClock(hour);
      audio.setHour(hour);
    });
    session.bus.on('nearInteractable', ({ id, label }) => {
      if (id && this.dialogue.hidden && !this.cinematic) {
        this.prompt.textContent = label ?? 'Look';
        this.prompt.hidden = false;
      } else this.prompt.hidden = true;
    });
    session.bus.on('regionEntered', ({ name }) => {
      if (!this.cinematic) this.toast(name);
    });
    this.applySettings();
    this.updateClock(session.state.world.hour);
    this.setObjective(session.state.story.objective);
  }

  private updateClock(hour: number) {
    const ph = phaseOf(hour);
    const night = ph === 'night' || ph === 'evening';
    this.clockIcon.innerHTML = night ? MOON : SUN;
    this.clockLabel.textContent = PHASE_LABEL[ph];
    this.clock.dataset.phase = ph;
  }

  setCinematic(on: boolean) {
    this.cinematic = on;
    this.hudTop.classList.toggle('faded', on);
    this.objective.classList.toggle('faded', on);
    this.badge?.setHidden(on);
    if (on) this.prompt.hidden = true;
    document.body.classList.toggle('cinematic', on);
  }

  setObjective(text: string | null) {
    this.objective.textContent = text ?? '';
    this.objective.hidden = !text;
  }

  toast(text: string, ms = 3200) {
    this.toastEl.textContent = text;
    this.toastEl.classList.add('show');
    window.setTimeout(() => this.toastEl.classList.remove('show'), ms);
  }

  /** Fade the whole screen to a colour (0..1). Resolves when done. */
  fadeTo(opacity: number, ms: number, color = '#f4efe1'): Promise<void> {
    this.fade.style.background = color;
    this.fade.style.transition = session.state.settings.reducedMotion ? 'none' : `opacity ${ms}ms ease`;
    this.fade.style.opacity = String(opacity);
    return new Promise((r) => window.setTimeout(r, session.state.settings.reducedMotion ? 0 : ms));
  }

  /** Plays a conversation; resolves when it ends. */
  playConversation(conv: Conversation, hooks: ConversationHooks = {}): Promise<void> {
    const runner = new DialogueRunner(conv, session.state);
    this.prompt.hidden = true;
    return new Promise((resolve) => {
      const finish = () => {
        this.dialogue.hidden = true;
        this.advance = null;
        this.choiceHandler = null;
        session.markDirty();
        resolve();
      };
      const show = () => {
        const n = runner.current;
        if (runner.done || !n) return finish();
        const text = runner.resolvedText();
        const expr = runner.resolvedExpr();
        hooks.onNode?.(n, text, expr);
        this.dialogue.dataset.speaker = n.speaker;
        this.dlgName.textContent = NAMES[n.speaker];
        this.dlgChoices.innerHTML = '';
        this.choiceHandler = null;
        const choices = runner.availableChoices();
        if (text) this.typeText(text);
        else this.dlgText.textContent = '';
        this.dlgText.hidden = !text;
        this.dlgMore.hidden = choices.length > 0;
        if (choices.length) {
          choices.forEach((c, i) => {
            const b = el('button', 'choice', c.text);
            b.dataset.key = String(i + 1);
            b.onclick = (e) => {
              e.stopPropagation();
              this.choiceHandler?.(i);
            };
            this.dlgChoices.append(b);
          });
          this.choiceHandler = (i) => {
            if (!runner.availableChoices()[i]) return;
            audio.tap();
            runner.choose(i);
            show();
          };
        }
      };
      this.advance = () => {
        runner.advance();
        show();
      };
      this.dialogue.hidden = false;
      show();
    });
  }

  private typeText(text: string) {
    if (this.typing) window.clearInterval(this.typing);
    this.dlgText.dataset.full = text;
    if (session.state.settings.reducedMotion) {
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
  }

  private next() {
    if (this.typing) {
      window.clearInterval(this.typing);
      this.typing = null;
      this.dlgText.textContent = this.dlgText.dataset.full ?? this.dlgText.textContent;
      return;
    }
    if (this.choiceHandler) return;
    this.advance?.();
  }

  get dialogueOpen() {
    return !this.dialogue.hidden || this.animalCard.isOpen || !this.settings.hidden || this.bag.isOpen || this.menu.visible;
  }

  /** Name shown for 'companion' lines (set when a companion joins). */
  setCompanionName(name: string | null) {
    NAMES.companion = name ?? '';
  }

  /** Title screen. Resolves with the player's choice. */
  showTitle(hasSave: boolean): Promise<'new' | 'continue'> {
    this.title.innerHTML = '';
    const inner = el('div', 'title-inner');
    const h = el('h1', 'title-name', 'The Atlas of Elsewhere');
    const sub = el('p', 'title-sub', 'a small adventure, for Cosmica');
    const btns = el('div', 'title-btns');
    inner.append(h, sub, btns);
    this.title.append(inner);
    this.title.hidden = false;
    this.setCinematic(true);
    return new Promise((resolve) => {
      const go = (choice: 'new' | 'continue') => {
        audio.start();
        this.syncAudio();
        this.title.classList.add('leaving');
        window.setTimeout(() => {
          this.title.hidden = true;
          this.title.classList.remove('leaving');
          resolve(choice);
        }, session.state.settings.reducedMotion ? 0 : 900);
      };
      if (hasSave) {
        const c = el('button', 'title-btn primary', 'Continue the journey');
        c.onclick = () => go('continue');
        const n = el('button', 'title-btn', 'Begin again');
        n.onclick = () => {
          if (window.confirm('Begin again from the very first lily? Your current journey will be forgotten.')) go('new');
        };
        btns.append(c, n);
      } else {
        const b = el('button', 'title-btn primary', 'Begin');
        b.onclick = () => go('new');
        btns.append(b);
      }
      const note = el('p', 'title-note', 'Best with sound on. Tap or click to walk.');
      inner.append(note);
    });
  }

  private buildSettings() {
    const wrap = el('div', 'modal-wrap');
    wrap.hidden = true;
    const card = el('div', 'modal');
    card.setAttribute('role', 'dialog');
    card.setAttribute('aria-label', 'Settings');
    const h = el('h2', '', 'Settings');
    const s = () => session.state.settings;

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
      toggle('Music', () => s().musicOn, (v) => (s().musicOn = v)),
      slider('Music volume', 0, 1, 0.05, () => s().musicVolume, (v) => (s().musicVolume = v)),
      toggle('Nature sounds', () => s().ambienceOn, (v) => (s().ambienceOn = v)),
      toggle('Reduce motion', () => s().reducedMotion, (v) => (s().reducedMotion = v)),
      toggle('Let time flow', () => s().timeFlows, (v) => (s().timeFlows = v)),
      slider('Text size', 0.9, 1.4, 0.05, () => s().textScale, (v) => (s().textScale = v)),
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

  private syncAudio() {
    const s = session.state.settings;
    audio.setLevels({ musicOn: s.musicOn, ambienceOn: s.ambienceOn, musicVolume: s.musicVolume, sfxVolume: s.sfxVolume });
  }

  applySettings() {
    const s = session.state.settings;
    document.documentElement.style.setProperty('--text-scale', String(s.textScale));
    document.documentElement.classList.toggle('reduced-motion', s.reducedMotion);
    this.syncAudio();
  }
}

export const ui = new Hud();
