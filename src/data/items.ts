/** Everything that can be in their bag. */
export interface ItemDef {
  id: string;
  name: string;
  desc: string;
  kind: 'tool' | 'clue' | 'keepsake';
  /** a tool that can be used from the bag */
  use?: 'chairs' | 'camp';
}

export const ITEMS: Record<string, ItemDef> = {
  foldingChairs: {
    id: 'foldingChairs', kind: 'tool', use: 'chairs',
    name: 'Two folding chairs',
    desc: 'One sage, one cream. Neilu insists on carrying both, then complains about it, then insists again.',
  },
  campKit: {
    id: 'campKit', kind: 'tool', use: 'camp',
    name: 'A little camp',
    desc: 'A small tent, a thick blanket, a lantern and a tin of tea. Everything you need for one night somewhere beautiful.',
  },
  mapFragmentStation: { id: 'mapFragmentStation', kind: 'clue', name: 'Map fragment: a railway line', desc: 'A torn piece of a hand-drawn map. A railway line ends in a small circle.' },
  mapFragmentLibrary: { id: 'mapFragmentLibrary', kind: 'clue', name: 'Map fragment: a many-windowed building', desc: 'A torn map piece showing a tall building with dozens of tiny windows.' },
  lilyLocket: { id: 'lilyLocket', kind: 'keepsake', name: 'A brass locket', desc: 'Inside: one pressed white lily, perfectly kept.' },
  inkPot: { id: 'inkPot', kind: 'clue', name: 'A pot of lavender ink', desc: 'The same colour as the ruler-drawn lines on the blank signpost.' },
  brassKey: { id: 'brassKey', kind: 'clue', name: 'A very small brass key', desc: 'Too small for a door. Perhaps a drawer, or a box.' },
  letterFragment: { id: 'letterFragment', kind: 'clue', name: 'A letter scrap', desc: '"…if the map forgets us, I will draw us again…"' },
  surveyFeather: { id: 'surveyFeather', kind: 'clue', name: 'A feather with numbers', desc: 'Tiny inked coordinates run along the spine of a long grey feather.' },
  surveyPin: { id: 'surveyPin', kind: 'clue', name: 'A survey pin', desc: 'A cartographer\'s pin, its head stamped with two tiny stars.' },
};

export function itemName(id: string) {
  return ITEMS[id]?.name ?? id;
}
