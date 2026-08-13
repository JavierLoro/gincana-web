import { describe, expect, it } from 'vitest';
import { createProjectBundle } from '$lib/storage/factories';
import { validateProject } from './project';

describe('project validation', () => {
	it('detects missing route steps and resources', () => {
		const bundle = createProjectBundle('Test');
		bundle.routes.push({ id: 'route', projectId: bundle.project.id, teamId: 'team', steps: [{ puzzleId: 'missing', order: 0 }] });
		expect(validateProject(bundle).map((issue) => issue.code)).toContain('route.step.missing');
	});
});
