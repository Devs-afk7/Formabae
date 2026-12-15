/**
 * Phase 01 observation content. From Phase 02 these become full
 * dialogue-engine conversations; ids stay stable.
 */
export interface ObservationDef {
  label: string;
  lines: { speaker: 'cosmica' | 'neilu' | 'narration'; text: string; expr?: string }[];
}

export const OBSERVATIONS: Record<string, ObservationDef> = {
  meadow_symbol_stone: {
    label: 'A strange standing stone',
    lines: [
      { speaker: 'narration', text: 'Moss-soft stone. Someone carved two small stars into it, joined by one golden thread.' },
      { speaker: 'neilu', text: 'Maybe it means… this is where the snacks are buried.', expr: 'thinking' },
      { speaker: 'cosmica', text: 'Chup. It looks old. Older than this field.', expr: 'smug' },
    ],
  },
};
