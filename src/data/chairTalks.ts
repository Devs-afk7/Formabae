import type { Condition, Speaker } from '../core/Dialogue';

export interface Talk {
  id: string;
  when?: Condition;
  lines: { speaker: Speaker; text: string; expr?: string }[];
}

/**
 * Little conversations for sitting together. The first unheard talk whose
 * condition holds is chosen, so place, time, companion and story progress
 * all shape what they talk about. Each is heard once; then generic ones.
 */
export const CHAIR_TALKS: Talk[] = [
  {
    id: 'falls_view', when: { region: 'mistfalls' },
    lines: [
      { speaker: 'neilu', text: 'Do you think waterfalls get tired?', expr: 'thinking' },
      { speaker: 'cosmica', text: 'What?', expr: 'surprised' },
      { speaker: 'neilu', text: 'Falling all day. Every day. Never a day off.', expr: 'thinking' },
      { speaker: 'cosmica', text: 'You worry about the strangest things. It\'s… kind of sweet. Kind of stewpid.', expr: 'smile' },
    ],
  },
  {
    id: 'wood_dark', when: { all: [{ region: 'wildwood' }, { phase: ['evening', 'night'] }] },
    lines: [
      { speaker: 'neilu', text: 'The wood is very dark now.', expr: 'shy' },
      { speaker: 'cosmica', text: 'Are you scared, Golden Retriever?', expr: 'smug' },
      { speaker: 'neilu', text: 'No. I\'m holding your hand so YOU won\'t be scared.', expr: 'pout' },
      { speaker: 'cosmica', text: 'Mhm. Your hand is shaking.', expr: 'smug' },
      { speaker: 'neilu', text: 'It\'s… vibrating. With bravery.', expr: 'teary' },
    ],
  },
  {
    id: 'golden_hour', when: { phase: ['golden', 'sunset'] },
    lines: [
      { speaker: 'neilu', text: 'The light makes you look like a painting.', expr: 'blush' },
      { speaker: 'cosmica', text: 'K herya?', expr: 'smug' },
      { speaker: 'neilu', text: 'Kei haina.', expr: 'shy' },
      { speaker: 'cosmica', text: 'You were staring again.', expr: 'blush' },
      { speaker: 'neilu', text: 'The sunset was in the way. I had to look past it.', expr: 'blush' },
    ],
  },
  {
    id: 'night_sky', when: { phase: ['night'] },
    lines: [
      { speaker: 'cosmica', text: 'There are so many stars here. More than at home.', expr: 'thinking' },
      { speaker: 'neilu', text: 'Where is home, though? I keep trying to remember the road here and there isn\'t one.', expr: 'thinking' },
      { speaker: 'cosmica', text: 'Maybe home is just… wherever this is. With you.', expr: 'blush' },
      { speaker: 'neilu', text: 'That\'s the nicest thing anyone has ever said in a field.', expr: 'teary' },
    ],
  },
  {
    id: 'morning', when: { phase: ['dawn', 'morning'] },
    lines: [
      { speaker: 'neilu', text: 'Morning, Cosmo.', expr: 'smile' },
      { speaker: 'cosmica', text: 'Your hair is doing something.', expr: 'smug' },
      { speaker: 'neilu', text: 'It\'s always doing something. It has its own plans.', expr: 'pout' },
      { speaker: 'cosmica', text: 'I like its plans.', expr: 'smile' },
    ],
  },
  {
    id: 'companion_chat', when: { flag: 'companionChosen' },
    lines: [
      { speaker: 'neilu', text: 'Do you think our little friend likes me?', expr: 'thinking' },
      { speaker: 'cosmica', text: 'They like me more.', expr: 'smug' },
      { speaker: 'neilu', text: 'That\'s fair. Everyone likes you more. I like you more.', expr: 'happy' },
      { speaker: 'cosmica', text: 'Than who?', expr: 'thinking' },
      { speaker: 'neilu', text: 'Than everything.', expr: 'blush' },
    ],
  },
  {
    id: 'mystery_thoughts', when: { flag: 'knowsHollowmere' },
    lines: [
      { speaker: 'cosmica', text: 'Hollowmere. The blank signpost. A keeper who left her kettle warm. Someone is missing, Neilu.', expr: 'thinking' },
      { speaker: 'neilu', text: 'For my calculations, they\'re probably on holiday.', expr: 'thinking' },
      { speaker: 'cosmica', text: 'Without their kettle?', expr: 'smug' },
      { speaker: 'neilu', text: '…Okay, that\'s suspicious. Nobody leaves their kettle.', expr: 'surprised' },
    ],
  },
  {
    id: 'photo_bench', when: { flag: 'hasBenchPhoto' },
    lines: [
      { speaker: 'cosmica', text: 'I keep thinking about that photograph. The bench by the lake.', expr: 'thinking' },
      { speaker: 'neilu', text: 'The two people in it were sitting like this.', expr: 'smile' },
      { speaker: 'cosmica', text: 'They were sitting closer.', expr: 'smug' },
      { speaker: 'neilu', text: 'Is that… an invitation?', expr: 'blush' },
      { speaker: 'cosmica', text: 'Chup and come here.', expr: 'blush' },
    ],
  },
  {
    id: 'first_sit',
    lines: [
      { speaker: 'neilu', text: 'See? I told you the chairs were worth carrying.', expr: 'happy' },
      { speaker: 'cosmica', text: 'You said that eleven times.', expr: 'smug' },
      { speaker: 'neilu', text: 'And I was right eleven times.', expr: 'happy' },
    ],
  },
  {
    id: 'nicknames',
    lines: [
      { speaker: 'neilu', text: 'Can I ask you something important?', expr: 'thinking' },
      { speaker: 'cosmica', text: 'No.', expr: 'smug' },
      { speaker: 'neilu', text: 'Which nickname is your favourite? Heeru, Cosmilu, Cosmo or Meownie Coonie?', expr: 'happy' },
      { speaker: 'cosmica', text: 'That depends on whether you\'re being annoying.', expr: 'smug' },
      { speaker: 'neilu', text: 'And if I\'m being annoying?', expr: 'thinking' },
      { speaker: 'cosmica', text: 'Then my favourite is "Neilu, chup".', expr: 'happy' },
    ],
  },
  {
    id: 'quiet_hand',
    lines: [
      { speaker: 'narration', text: 'Neither of them says anything for a while. Neilu\'s thumb draws slow circles on the back of Cosmica\'s hand.' },
      { speaker: 'cosmica', text: '…This is nice.', expr: 'smile' },
      { speaker: 'neilu', text: 'Yeah.', expr: 'blush' },
    ],
  },
];

/** When everything has been heard: gentle, repeatable lines. */
export const GENERIC_TALKS: Talk['lines'][] = [
  [{ speaker: 'neilu', text: 'I could sit here forever.', expr: 'smile' }, { speaker: 'cosmica', text: 'You\'d get hungry in ten minutes.', expr: 'smug' }],
  [{ speaker: 'cosmica', text: 'Your shoulder is a good shoulder.', expr: 'smile' }, { speaker: 'neilu', text: 'It was made for this, I think.', expr: 'blush' }],
  [{ speaker: 'neilu', text: 'Thank you for coming on this weird adventure with me.', expr: 'shy' }, { speaker: 'cosmica', text: 'I think you came on it with me, Stewpid.', expr: 'smile' }],
];
