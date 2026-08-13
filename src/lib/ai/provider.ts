export interface NarrativeRequest { solution: string; theme?: string; }
export interface HintRequest extends NarrativeRequest { mechanism: string; }
export interface AcrosticRequest extends NarrativeRequest { initials: string[]; }
export interface PuzzleAIProvider { generateNarrative(request: NarrativeRequest): Promise<string>; generateHints(request: HintRequest): Promise<string[]>; generateAcrostic(request: AcrosticRequest): Promise<string[]>; }
