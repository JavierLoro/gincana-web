import type { Difficulty, PuzzleMaterial } from '$lib/puzzles/core/types';

export interface Project { id: string; name: string; description?: string; theme?: string; ageRange?: string; difficulty?: Difficulty; estimatedDuration?: number; createdAt: string; updatedAt: string; }
export type LocationTag = 'indoor' | 'outdoor' | 'water' | 'quiet' | 'visible' | 'hidden' | 'electricity' | 'can_attach_paper' | 'can_hide_object';
export interface Location { id: string; projectId: string; name: string; description?: string; tags: LocationTag[]; order: number; }
export interface Puzzle { id: string; projectId: string; name: string; templateId: string; solution: string; difficulty: Difficulty; startLocationId?: string; destinationLocationId?: string; externalClueLocationId?: string; configuration: Record<string, unknown>; generatedData: Record<string, unknown>; materials: PuzzleMaterial[]; resources?: PuzzleResource[]; createdAt: string; updatedAt: string; }
export interface Team { id: string; projectId: string; name: string; color?: string; }
export interface RouteStep { puzzleId: string; order: number; }
export interface Route { id: string; projectId: string; teamId: string; steps: RouteStep[]; }
export interface PuzzleDependency { sourcePuzzleId: string; targetPuzzleId: string; resourceKey: string; description?: string; }
export interface PuzzleResource { key: string; value: string; type: 'letter' | 'number' | 'word' | 'symbol' | 'key' | 'map_fragment'; }
export interface ProjectBundle { project: Project; locations: Location[]; puzzles: Puzzle[]; teams: Team[]; routes: Route[]; dependencies: PuzzleDependency[]; }
