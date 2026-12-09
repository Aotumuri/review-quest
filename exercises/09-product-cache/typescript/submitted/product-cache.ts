import type { Product } from './product-store.ts';

export class ProductCache {
  private readonly entries = new Map<string, { product: Product; expiresAt: number }>();
  private readonly now: () => number;

  constructor(now = Date.now) {
    this.now = now;
  }

  get(id: string) {
    const entry = this.entries.get(id);
    if (!entry) return undefined;
    if (entry.expiresAt > this.now()) return entry.product;
    this.entries.delete(id);
    return undefined;
  }

  put(product: Product) {
    this.entries.set(product.id, { product, expiresAt: this.now() + 60_000 });
  }

  delete(id: string) {
    this.entries.delete(id);
  }
}
