import type { PuzzleGenerationResult, PuzzleTemplate } from './types';

export type RegisteredPuzzleTemplate = PuzzleTemplate<Record<string, unknown>, PuzzleGenerationResult>;

export class PuzzleRegistry {
	private readonly templates = new Map<string, RegisteredPuzzleTemplate>();

	register(template: RegisteredPuzzleTemplate): void {
		if (this.templates.has(template.metadata.id)) throw new Error(`Duplicate puzzle template: ${template.metadata.id}`);
		this.templates.set(template.metadata.id, template);
	}

	get(templateId: string): RegisteredPuzzleTemplate {
		const template = this.templates.get(templateId);
		if (!template) throw new Error(`Unknown puzzle template: ${templateId}`);
		return template;
	}

	list(): RegisteredPuzzleTemplate[] {
		return [...this.templates.values()];
	}
}
