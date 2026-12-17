import { readFileSync } from "node:fs"
import path from "node:path"

const packageJson = JSON.parse(
  readFileSync(path.resolve(__dirname, "..", "package.json"), "utf8"),
) as { peerDependencies: Record<string, string> }

// Only handles `^X.Y.Z` alternatives joined by `||`, which is all the peer ranges here use.
function isSatisfiedByCaret(range: string, version: string): boolean {
  const [major, minor, patch] = version.split(".").map(Number)
  return range.split("||").some((alt) => {
    const m = alt.trim().match(/^\^(\d+)\.(\d+)\.(\d+)$/)
    if (!m) return false
    const [lo, loMinor, loPatch] = [m[1], m[2], m[3]].map(Number)
    return (
      major === lo &&
      (minor > loMinor || (minor === loMinor && patch >= loPatch))
    )
  })
}

describe("peerDependencies", () => {
  const range = packageJson.peerDependencies["eslint-plugin-unicorn"]

  it.each(["80.0.0", "81.0.2"])(
    "accepts eslint-plugin-unicorn %s",
    (version) => {
      expect(isSatisfiedByCaret(range, version)).toBe(true)
    },
  )
})
