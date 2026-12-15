import type { RegionDef } from '../../world/Region';
import { firstMeadow } from './firstMeadow';

export const REGIONS: Record<string, RegionDef> = {
  [firstMeadow.id]: firstMeadow,
};

export function getRegion(id: string): RegionDef {
  return REGIONS[id] ?? firstMeadow;
}
