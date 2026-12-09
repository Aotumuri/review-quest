export interface Settings {
  language: string;
  summaryEnabled: boolean;
}

export function decode(record: unknown): Settings {
  const data = record as { version: number } & Settings;
  if (data.version !== 1) throw new Error('unsupported settings version');
  return { language: data.language, summaryEnabled: data.summaryEnabled };
}

export function encode(settings: Settings) {
  return { version: 1, ...settings };
}
