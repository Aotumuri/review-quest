export interface CartLine {
  unitCents: number;
  quantity: number;
}

export function centsForOrder(lines: readonly CartLine[]) {
  return lines.reduce((total, line) => total + line.unitCents * line.quantity, 0);
}
