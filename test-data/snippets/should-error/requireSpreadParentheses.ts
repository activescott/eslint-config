export function largest(a: number[], b: number[], isFirst: boolean): number {
  return Math.max(...isFirst ? a : b)
}
