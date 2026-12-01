export function connect(
  host: string,
  port?: number,
  timeout?: number,
  options: { retries: number } = { retries: 1 },
): string {
  return `${host}:${String(port)}:${String(timeout)}:${String(options.retries)}`
}
