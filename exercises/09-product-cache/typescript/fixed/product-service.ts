import { ProductCache } from './product-cache.ts';
import type { Product, ProductStore } from './product-store.ts';

export class ProductService {
  constructor(store: ProductStore, cache: ProductCache) {
    this.store = store;
    this.cache = cache;
  }

  private readonly store: ProductStore;
  private readonly cache: ProductCache;

  get(id: string) {
    const cached = this.cache.get(id);
    if (cached) return cached;
    const product = this.store.get(id);
    if (product) this.cache.put(product);
    return product;
  }

  update(product: Product) {
    this.store.put(product);
    this.cache.delete(product.id);
  }
}
