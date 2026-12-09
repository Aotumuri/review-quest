export interface Product {
  id: string;
  name: string;
}

export interface ProductStore {
  get(id: string): Product | undefined;
  put(product: Product): void;
}
