import type { RegionDef } from '../../world/Region';
import { firstMeadow } from './firstMeadow';
import { willowbrook } from './willowbrook';
import { sanctuary } from './sanctuary';
import { wildwood } from './wildwood';
import { mistfalls } from './mistfalls';

export const REGIONS: Record<string, RegionDef> = {
  [firstMeadow.id]: firstMeadow,
  [willowbrook.id]: willowbrook,
  [sanctuary.id]: sanctuary,
  [wildwood.id]: wildwood,
  [mistfalls.id]: mistfalls,
};

export function getRegion(id: string): RegionDef {
  return REGIONS[id] ?? firstMeadow;
}
