import type { Product, ProductStore } from './product-store.ts';

export class ProductService {
  private readonly store: ProductStore;

  constructor(store: ProductStore) {
    this.store = store;
  }

  get(id: string) {
    return this.store.get(id);
  }

  update(product: Product) {
    this.store.put(product);
  }
}
