import type { RegionDef } from '../../world/Region';
import { firstMeadow } from './firstMeadow';
import { willowbrook } from './willowbrook';
import { sanctuary } from './sanctuary';

export const REGIONS: Record<string, RegionDef> = {
  [firstMeadow.id]: firstMeadow,
  [willowbrook.id]: willowbrook,
  [sanctuary.id]: sanctuary,
};

export function getRegion(id: string): RegionDef {
  return REGIONS[id] ?? firstMeadow;
}
