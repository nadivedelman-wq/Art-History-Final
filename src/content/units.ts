import type { Unit, UnitId } from '../types';

export const UNITS: Unit[] = [
  { id: 'prehistoric-near-east', name: 'Prehistory & Ancient Near East', scope: 'cumulative' },
  { id: 'egypt', name: 'Ancient Egypt', scope: 'cumulative' },
  { id: 'early-china-japan', name: 'Early China & Japan (Neolithic–Qin)', scope: 'cumulative' },
  { id: 'aegean-greek', name: 'Aegean & Greek', scope: 'cumulative' },
  { id: 'roman', name: 'Etruscan & Roman Art', scope: 'new' },
  { id: 'china-japan', name: 'Art of China and Japan', scope: 'new' },
  { id: 'americas', name: 'Art of the Americas', scope: 'new' },
  { id: 'jewish-christian-islamic', name: 'Early Jewish, Christian & Islamic', scope: 'new' },
  { id: 'medieval-europe', name: 'Art of Medieval Europe', scope: 'new' },
  { id: 'buddhism', name: 'Dissemination of Buddhism', scope: 'new' },
  { id: 'byzantine', name: 'Byzantine Empire', scope: 'new' },
];

export const UNIT_BY_ID: Record<UnitId, Unit> = Object.fromEntries(
  UNITS.map((u) => [u.id, u]),
) as Record<UnitId, Unit>;

export function unitName(id: UnitId): string {
  return UNIT_BY_ID[id]?.name ?? id;
}
