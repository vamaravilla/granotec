/** Coerce SQL Server decimal values (often strings) to number. */
export function toNumber(value: string | number | null | undefined): number {
  if (value === null || value === undefined) {
    return 0;
  }
  return typeof value === 'number' ? value : parseFloat(value);
}
