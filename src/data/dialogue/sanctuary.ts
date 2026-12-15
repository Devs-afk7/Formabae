import type { Conversation } from '../../core/Dialogue';

export const sanctuaryArrival: Conversation = {
  id: 'sanctuary_arrival',
  start: 'a1',
  nodes: {
    a1: { speaker: 'narration', text: 'Beyond the fog: a green valley full of small sounds. Hooves. Squeaks. A sneeze. Something, somewhere, is purring.', next: 'a2' },
    a2: { speaker: 'neilu', text: 'Cosmilu. Cosmilu. Cosmilu. Puppies. Kittens. A baby goat. Is that a baby goat? THAT\'S A BABY GOAT.', expr: 'happy', next: 'a3' },
    a3: { speaker: 'cosmica', text: 'Breathe, Golden Retriever.', expr: 'smug', next: 'a4' },
    a4: { speaker: 'neilu', text: 'I can\'t. They\'re too small. My heart is the wrong size for this.', expr: 'teary', next: 'a5' },
    a5: { speaker: 'cosmica', text: 'There\'s a hut by the paddocks. Maybe whoever looks after them is inside.', expr: 'thinking', set: { sanctuaryArrived: true } },
  },
};

export const keeperLedger: Conversation = {
  id: 'keeper_ledger',
  start: 'k1',
  nodes: {
    k1: { speaker: 'narration', text: 'The hut is empty. A kettle, still faintly warm. Fourteen little bowls in a row. A ledger open on the table.', next: 'k2' },
    k2: { speaker: 'narration', text: 'Fourteen names, each with a note: "Meownie: notices everything." "Bhalu: strong, but gentle about it." "Pani: do not let her bubble pop."', next: 'k3' },
    k3: { speaker: 'cosmica', text: 'This handwriting… it\'s the same as on the back of the photograph.', expr: 'surprised', if: { flag: 'hasBenchPhoto' }, else: 'k3b', next: 'k4' },
    k3b: { speaker: 'cosmica', text: 'Somebody loves these animals very much. And left in a hurry.', expr: 'thinking', next: 'k4' },
    k4: { speaker: 'narration', text: 'At the bottom of the page, underlined twice: "Let one of them choose you. They will follow you to the very end."', next: 'k5' },
    k5: { speaker: 'neilu', text: 'The very end of what?', expr: 'thinking', next: 'k6' },
    k6: { speaker: 'cosmica', text: 'I don\'t know. But I think we\'re meant to take one of them with us.', expr: 'neutral', next: 'k7' },
    k7: { speaker: 'neilu', text: 'Only one? I want all fourteen. I would carry all fourteen.', expr: 'pout', next: 'k8' },
    k8: { speaker: 'cosmica', text: 'You can\'t carry yourself up a hill without stopping for snacks.', expr: 'smug', set: { readLedger: true } },
  },
};

export const sanctuaryEastGate: Conversation = {
  id: 'sanctuary_east_gate',
  start: 'g1',
  nodes: {
    g1: { speaker: 'narration', text: 'The path east leads out of the valley, into a deep green wood.', next: 'g2' },
    g2: {
      speaker: 'cosmica',
      text: 'Not yet. The ledger said to let one of them choose us first.',
      expr: 'thinking',
      variants: [{ when: { flag: 'companionChosen' }, text: 'Ready? Once we leave, there\'s no swapping friends. We go together, all three of us.' }],
      next: 'g3',
    },
    g3: {
      speaker: 'neilu',
      text: 'And this wood looks extremely dark. I vote for snacks before dark woods.',
      expr: 'shy',
      if: { not: { flag: 'companionChosen' } },
      else: 'g4',
    },
    g4: {
      speaker: 'cosmica',
      text: '',
      choices: [
        { text: 'Leave the sanctuary together', next: 'g5', set: { companionLocked: true } },
        { text: 'Stay a little longer', next: 'g6' },
      ],
    },
    g5: { speaker: 'neilu', text: 'Team of three. Best team. Let\'s go.', expr: 'happy' },
    g6: { speaker: 'neilu', text: 'Good. I wasn\'t finished patting things.', expr: 'happy' },
  },
};
