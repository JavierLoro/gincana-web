import type { ProjectBundle } from '$lib/domain/types';

export function createUuid(
	randomUUID: (() => string) | null | undefined = typeof globalThis.crypto?.randomUUID === 'function' ? globalThis.crypto.randomUUID.bind(globalThis.crypto) : undefined,
	fillRandom: (bytes: Uint8Array<ArrayBuffer>) => void = (bytes) => { globalThis.crypto.getRandomValues(bytes); }
): string {
	if (randomUUID) return randomUUID();
	const bytes = new Uint8Array(new ArrayBuffer(16));
	fillRandom(bytes);
	bytes[6] = (bytes[6]! & 0x0f) | 0x40;
	bytes[8] = (bytes[8]! & 0x3f) | 0x80;
	const hex = [...bytes].map((byte) => byte.toString(16).padStart(2, '0')).join('');
	return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

export function createId(prefix: string): string { return `${prefix}-${createUuid()}`; }
export function createProjectBundle(name: string): ProjectBundle { const now = new Date().toISOString(); return { project: { id: createId('project'), name, theme: 'pirates', difficulty: 'medium', createdAt: now, updatedAt: now }, locations: [], puzzles: [], teams: [], routes: [], dependencies: [] }; }
