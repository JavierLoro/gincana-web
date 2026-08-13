import type { AnswerNormalizationOptions } from './types';

const defaultOptions: Required<AnswerNormalizationOptions> = {
	ignoreAccents: true,
	ignoreSpaces: false,
	ignorePunctuation: false,
	caseInsensitive: true
};

export function normalizeAnswer(
	answer: string,
	options: AnswerNormalizationOptions = {}
): string {
	const resolved = { ...defaultOptions, ...options };
	let normalized = answer.trim();
	if (resolved.ignoreAccents) {
		normalized = normalized.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
	}
	if (resolved.ignoreSpaces) normalized = normalized.replace(/\s+/g, '');
	if (resolved.ignorePunctuation) normalized = normalized.replace(/[^\p{L}\p{N}\s]/gu, '');
	if (resolved.caseInsensitive) normalized = normalized.toLocaleUpperCase('es');
	return normalized;
}

export function validateNormalizedAnswer(
	submittedAnswer: string,
	expectedAnswer: string,
	options?: AnswerNormalizationOptions
): boolean {
	return normalizeAnswer(submittedAnswer, options) === normalizeAnswer(expectedAnswer, options);
}
