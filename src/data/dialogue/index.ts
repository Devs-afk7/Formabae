import type { Conversation } from '../../core/Dialogue';
import { meadowStone, meadowPhoto, meadowCarving, brookSignpost, brookFog, brookStones } from './meadow';
import { keeperLedger, sanctuaryArrival, sanctuaryEastGate } from './sanctuary';
import { wildwoodArrival, woodSurveyMarker, woodFairyRing, fallsViewpoint, fallsRails } from './wild';

/** Interactable id → conversation and the prompt label shown when near. */
export const INTERACTIONS: Record<string, { label: string; conv: Conversation; discovery?: boolean }> = {
  meadow_symbol_stone: { label: 'A strange standing stone', conv: meadowStone, discovery: true },
  meadow_photo: { label: 'Something in the lilies', conv: meadowPhoto, discovery: true },
  meadow_tree_carving: { label: 'Marks on the bark', conv: meadowCarving, discovery: true },
  brook_signpost: { label: 'A blank signpost', conv: brookSignpost, discovery: true },
  brook_stepping_stones: { label: 'Stepping stones', conv: brookStones, discovery: true },
  brook_fog: { label: 'The fog', conv: brookFog },
  keeper_ledger: { label: 'The keeper\'s hut', conv: keeperLedger, discovery: true },
  sanctuary_east_gate: { label: 'The path east', conv: sanctuaryEastGate },
  sanctuary_arrival: { label: '', conv: sanctuaryArrival },
  wildwood_arrival: { label: '', conv: wildwoodArrival },
  wood_survey_marker: { label: 'A mossy survey post', conv: woodSurveyMarker, discovery: true },
  wood_fairy_ring: { label: 'A ring of mushrooms', conv: woodFairyRing, discovery: true },
  falls_viewpoint: { label: 'The viewpoint', conv: fallsViewpoint, discovery: true },
  falls_rails: { label: 'Old rails', conv: fallsRails },
};
