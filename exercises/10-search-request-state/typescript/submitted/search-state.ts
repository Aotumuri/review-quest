export type SearchState =
  | { status: 'loading'; query: string }
  | { status: 'ready'; query: string; items: string[] }
  | { status: 'error'; query: string };

export interface SearchGateway {
  search(query: string): Promise<string[]>;
}
