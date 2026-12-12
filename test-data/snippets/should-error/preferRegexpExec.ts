export function firstDigits(text: string): string | undefined {
  return text.match(/\d+/)?.[0]
}
