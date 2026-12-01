import { execFileSync } from "node:child_process"
import path from "node:path"

// Runs in a child process because release.config.js is an ES module and jest's sandbox
// here is CommonJS (same reason as snippets.spec.ts).
const script = `
import config from "./release.config.js"
const { default: createPreset } = await import("conventional-changelog-conventionalcommits")
const parser = (await createPreset()).parser
const m = "feat!: x".match(parser.headerPattern)
console.log(JSON.stringify({ preset: config.preset, type: m && m[1] }))
`

describe("release config", () => {
  it("treats `feat!:` as a breaking feat, so semantic-release cuts a major", () => {
    const out = execFileSync(
      process.execPath,
      ["--input-type=module", "-e", script],
      { cwd: path.resolve(__dirname, "..") },
    ).toString()
    const result = JSON.parse(out)
    // the default angular preset cannot parse "feat!:" and silently releases nothing
    expect(result.preset).toBe("conventionalcommits")
    expect(result.type).toBe("feat")
  })
})
