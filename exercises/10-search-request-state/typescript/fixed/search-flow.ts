import type { SearchGateway, SearchState } from './search-state.ts';

export function createSearch(gateway: SearchGateway, publish: (state: SearchState) => void) {
  let latestRequest = 0;
  return async function search(query: string) {
    const request = ++latestRequest;
    publish({ status: 'loading', query });
    let items: string[];
    try {
      items = await gateway.search(query);
    } catch {
      if (request === latestRequest) publish({ status: 'error', query });
      return;
    }
    if (request === latestRequest) publish({ status: 'ready', query, items });
  };
}
