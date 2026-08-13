import type { ProjectBundle, PuzzleResource } from '$lib/domain/types';
import { normalizeAnswer, puzzleRegistry, type ValidationIssue } from '$lib/puzzles';
import type { PuzzleGenerationResult } from '$lib/puzzles/core/types';

export function validateProject(bundle: ProjectBundle, resources: Record<string, PuzzleResource[]> = Object.fromEntries(bundle.puzzles.map((puzzle) => [puzzle.id, puzzle.resources ?? []]))): ValidationIssue[] {
	const issues: ValidationIssue[] = [];
	const locationIds = new Set(bundle.locations.map((location) => location.id));
	const puzzleIds = new Set(bundle.puzzles.map((puzzle) => puzzle.id));

	for (const puzzle of bundle.puzzles) {
		if (!puzzle.solution.trim()) issues.push({ severity: 'error', code: 'puzzle.solution.required', message: `${puzzle.name} no tiene solución.`, entityId: puzzle.id });
		try {
			const template = puzzleRegistry.get(puzzle.templateId);
			if (template.decode && puzzle.generatedData.puzzleContent) {
				const decoded = template.decode(puzzle.generatedData as unknown as PuzzleGenerationResult, puzzle.configuration);
				if (normalizeAnswer(decoded) !== normalizeAnswer(puzzle.solution)) issues.push({ severity: 'error', code: 'puzzle.decode.mismatch', message: `${puzzle.name} no reproduce su solución al descodificarse.`, entityId: puzzle.id });
			}
		} catch { issues.push({ severity: 'error', code: 'puzzle.template.missing', message: `${puzzle.name} usa una plantilla no disponible.`, entityId: puzzle.id }); }
		for (const locationId of [puzzle.startLocationId, puzzle.destinationLocationId, puzzle.externalClueLocationId].filter(Boolean) as string[]) {
			if (!locationIds.has(locationId)) issues.push({ severity: 'error', code: 'puzzle.location.missing', message: `${puzzle.name} referencia un lugar que ya no existe.`, entityId: puzzle.id });
		}
		if (puzzle.externalClueLocationId && !puzzle.materials.some((item) => item.type === 'external_clue')) issues.push({ severity: 'warning', code: 'puzzle.external-clue.missing', message: `${puzzle.name} indica un lugar externo pero no genera una pista externa.`, entityId: puzzle.id });
	}

	for (const route of bundle.routes) {
		const produced = new Set<string>();
		for (const step of [...route.steps].sort((left, right) => left.order - right.order)) {
			if (!puzzleIds.has(step.puzzleId)) { issues.push({ severity: 'error', code: 'route.step.missing', message: 'Una ruta contiene una prueba eliminada.', entityId: route.id }); continue; }
			for (const dependency of bundle.dependencies.filter((item) => item.targetPuzzleId === step.puzzleId)) {
				if (!produced.has(dependency.resourceKey)) issues.push({ severity: 'warning', code: 'route.resource.unavailable', message: `La ruta necesita “${dependency.resourceKey}” antes de que se produzca.`, entityId: route.id });
			}
			for (const resource of resources[step.puzzleId] ?? []) produced.add(resource.key);
		}
	}
	for (const dependency of bundle.dependencies) {
		if (!puzzleIds.has(dependency.sourcePuzzleId) || !puzzleIds.has(dependency.targetPuzzleId)) issues.push({ severity: 'error', code: 'dependency.puzzle.missing', message: `La dependencia “${dependency.resourceKey}” referencia una prueba eliminada.` });
		else if (!(resources[dependency.sourcePuzzleId] ?? []).some((resource) => resource.key === dependency.resourceKey)) issues.push({ severity: 'warning', code: 'dependency.resource.missing', message: `La prueba origen no declara el recurso “${dependency.resourceKey}”.`, entityId: dependency.sourcePuzzleId });
	}
	return issues;
}
