import type { SearchGateway, SearchState } from './search-state.ts';

export function createSearch(gateway: SearchGateway, publish: (state: SearchState) => void) {
  let submitting = false;
  return async function search(query: string) {
    if (submitting) return;
    submitting = true;
    publish({ status: 'loading', query });
    try {
      const items = await gateway.search(query);
      publish({ status: 'ready', query, items });
    } catch {
      publish({ status: 'error', query });
    } finally {
      submitting = false;
    }
  };
}
