export interface Settings {
  language: string;
  summaryEnabled: boolean;
}

export function decode(record: unknown): Settings {
  const data = record as Record<string, unknown>;
  if (data.version === 1) {
    return { language: data.language as string, summaryEnabled: data.summaryEnabled as boolean };
  }
  if (data.version !== 2) throw new Error('unsupported settings version');
  const options = data.options as Settings | undefined;
  return { language: options?.language ?? 'ja', summaryEnabled: options?.summaryEnabled ?? false };
}

export function encode(settings: Settings) {
  return { version: 2, options: { ...settings } };
}
