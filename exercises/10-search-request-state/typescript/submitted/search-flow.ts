import type { SearchGateway, SearchState } from './search-state.ts';

export function createSearch(gateway: SearchGateway, publish: (state: SearchState) => void) {
  return async function search(query: string) {
    publish({ status: 'loading', query });
    try {
      const items = await gateway.search(query);
      publish({ status: 'ready', query, items });
    } catch {
      return;
    }
  };
}
