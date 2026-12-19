export const modes = ['Light', 'Dark', 'System'] as const;
export type Mode = (typeof modes)[number];

export function parseAppearance(value: string | null): Mode {
  return modes.find((mode) => mode === value) ?? 'System';
}

export function resolveDark(mode: Mode, system: string | null | undefined) {
  return mode === 'Dark' || (mode === 'System' && system === 'dark');
}
