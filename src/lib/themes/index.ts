export interface ThemeDefinition { id: string; name: string; fonts?: string[]; decorativeElements?: string[]; participantCardClass?: string; }
export const themes: ThemeDefinition[] = [{ id: 'pirates', name: 'Cartógrafos piratas', fonts: ['Fraunces', 'IBM Plex Mono'], decorativeElements: ['route-line', 'coordinate-stamp', 'torn-edge'], participantCardClass: 'theme-pirates' }];
