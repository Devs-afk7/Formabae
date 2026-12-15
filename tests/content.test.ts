import { describe, it, expect } from 'vitest';
import { INTERACTIONS } from '../src/data/dialogue';
import { openingMeeting, openingNarration } from '../src/data/dialogue/opening';
import { REGIONS } from '../src/data/regions';
import { isWalkable } from '../src/world/Region';
import { findRestSpot } from '../src/world/Rest';
import type { Conversation } from '../src/core/Dialogue';

const allConvs: Conversation[] = [openingMeeting, openingNarration, ...Object.values(INTERACTIONS).map((i) => i.conv)];

describe('content integrity', () => {
  it('every conversation link points at a real node', () => {
    for (const c of allConvs) {
      expect(c.nodes[c.start], `${c.id} start`).toBeDefined();
      for (const [id, n] of Object.entries(c.nodes)) {
        if (n.next) expect(c.nodes[n.next], `${c.id}.${id} -> ${n.next}`).toBeDefined();
        if (n.else) expect(c.nodes[n.else], `${c.id}.${id} else -> ${n.else}`).toBeDefined();
        for (const ch of n.choices ?? []) if (ch.next) expect(c.nodes[ch.next], `${c.id}.${id} choice -> ${ch.next}`).toBeDefined();
      }
    }
  });

  it('every interactable prop in every region has content', () => {
    for (const r of Object.values(REGIONS)) {
      for (const p of r.props) if (p.interact) expect(INTERACTIONS[p.interact], `${r.id}:${p.interact}`).toBeDefined();
    }
  });

  it('every region spawn and every exit arrival is walkable', () => {
    for (const r of Object.values(REGIONS)) {
      expect(isWalkable(r, r.spawn.x, r.spawn.y), `${r.id} spawn`).toBe(true);
      for (const e of r.exits) {
        const dest = REGIONS[e.to];
        // an exit may lead to a region built in a later phase only while it is locked
        if (!dest) {
          expect(e.requires, `${r.id} exit -> unbuilt ${e.to} must be locked`).toBeTruthy();
          continue;
        }
        expect(isWalkable(dest, e.arrive.x, e.arrive.y), `${r.id} -> ${e.to} arrival`).toBe(true);
      }
    }
  });

  it('every outdoor region has room for chairs and a camp near its spawn', () => {
    for (const r of Object.values(REGIONS)) {
      if (r.outdoor === false) continue;
      expect(findRestSpot(r, r.spawn.x + 200, r.spawn.y, 'chairs'), `${r.id} chairs`).not.toBeNull();
      expect(findRestSpot(r, r.spawn.x + 200, r.spawn.y, 'camp', 900), `${r.id} camp`).not.toBeNull();
    }
  });

  it('the hidden ending title never appears in early content', () => {
    const text = JSON.stringify(allConvs).toLowerCase();
    expect(text).not.toContain('between two stars');
    expect(text).not.toContain('dream');
  });
});
