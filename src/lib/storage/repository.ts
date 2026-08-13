import type { ProjectBundle } from '$lib/domain/types';
export interface ProjectRepository { list(): Promise<ProjectBundle[]>; get(projectId: string): Promise<ProjectBundle | undefined>; save(bundle: ProjectBundle): Promise<void>; delete(projectId: string): Promise<void>; }
const storageKey = 'gincana.projects.v1';
export class LocalProjectRepository implements ProjectRepository {
	private read(): ProjectBundle[] { if (typeof localStorage === 'undefined') return []; try { return JSON.parse(localStorage.getItem(storageKey) ?? '[]') as ProjectBundle[]; } catch { return []; } }
	async list(): Promise<ProjectBundle[]> { return this.read(); }
	async get(projectId: string): Promise<ProjectBundle | undefined> { return this.read().find((bundle) => bundle.project.id === projectId); }
	async save(bundle: ProjectBundle): Promise<void> { const bundles = this.read(); const index = bundles.findIndex((candidate) => candidate.project.id === bundle.project.id); if (index >= 0) bundles[index] = bundle; else bundles.push(bundle); localStorage.setItem(storageKey, JSON.stringify(bundles)); }
	async delete(projectId: string): Promise<void> { localStorage.setItem(storageKey, JSON.stringify(this.read().filter((bundle) => bundle.project.id !== projectId))); }
}
export const projectRepository: ProjectRepository = new LocalProjectRepository();
