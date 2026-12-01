export function connect(host: string, port?: number, timeout?: number): string {
  return `${host}:${String(port)}:${String(timeout)}`
}
