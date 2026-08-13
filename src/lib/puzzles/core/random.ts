function hashSeed(seed: string): number {
	let hash = 2166136261;
	for (let index = 0; index < seed.length; index += 1) {
		hash ^= seed.charCodeAt(index);
		hash = Math.imul(hash, 16777619);
	}
	return hash >>> 0;
}

export interface SeededRandom {
	next(): number;
	integer(min: number, max: number): number;
	pick<T>(values: readonly T[]): T;
	shuffle<T>(values: readonly T[]): T[];
}

export function createSeededRandom(seed: string): SeededRandom {
	let state = hashSeed(seed || 'gincana');
	const next = () => {
		state += 0x6d2b79f5;
		let value = state;
		value = Math.imul(value ^ (value >>> 15), value | 1);
		value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
		return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
	};

	return {
		next,
		integer(min, max) {
			return Math.floor(next() * (max - min + 1)) + min;
		},
		pick(values) {
			if (values.length === 0) throw new Error('Cannot pick from an empty collection.');
			return values[Math.floor(next() * values.length)]!;
		},
		shuffle(values) {
			const copy = [...values];
			for (let index = copy.length - 1; index > 0; index -= 1) {
				const other = Math.floor(next() * (index + 1));
				[copy[index], copy[other]] = [copy[other]!, copy[index]!];
			}
			return copy;
		}
	};
}
