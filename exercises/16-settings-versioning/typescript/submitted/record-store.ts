export interface RecordStore {
  read(id: string): unknown;
  write(id: string, record: unknown): void;
}
