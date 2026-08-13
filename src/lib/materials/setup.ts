import type { Location, Puzzle } from '$lib/domain/types';
import type { PuzzleMaterial } from '$lib/puzzles';

export interface MaterialSetupGroup { locationId: string; locationName: string; entries: Array<{ puzzle: Puzzle; material: PuzzleMaterial }>; }

export function groupMaterialsByLocation(puzzles: Puzzle[], locations: Location[]): MaterialSetupGroup[] {
	const names = new Map(locations.map((location) => [location.id, location.name]));
	const groups = new Map<string, MaterialSetupGroup>();
	for (const puzzle of puzzles) for (const material of puzzle.materials) {
		const locationId = material.placement?.locationId;
		if (!locationId) continue;
		const group = groups.get(locationId) ?? { locationId, locationName: names.get(locationId) ?? 'Lugar eliminado', entries: [] };
		group.entries.push({ puzzle, material });
		groups.set(locationId, group);
	}
	return [...groups.values()].sort((left, right) => left.locationName.localeCompare(right.locationName));
}
