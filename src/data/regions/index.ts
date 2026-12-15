import type { RegionDef } from '../../world/Region';
import { firstMeadow } from './firstMeadow';
import { willowbrook } from './willowbrook';

export const REGIONS: Record<string, RegionDef> = {
  [firstMeadow.id]: firstMeadow,
  [willowbrook.id]: willowbrook,
};

export function getRegion(id: string): RegionDef {
  return REGIONS[id] ?? firstMeadow;
}
