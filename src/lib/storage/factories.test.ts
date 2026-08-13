import { describe, expect, it } from 'vitest';
import { createUuid } from './factories';

describe('createUuid', () => {
	it('uses randomUUID when the secure-context API is available', () => {
		expect(createUuid(() => 'native-id')).toBe('native-id');
	});

	it('falls back to getRandomValues on HTTP LAN and Tailscale origins', () => {
		const uuid = createUuid(null, (bytes) => {
			bytes.fill(0xab);
			return bytes;
		});
		expect(uuid).toBe('abababab-abab-4bab-abab-abababababab');
	});
});
