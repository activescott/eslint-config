import { readdirSync, Dirent } from "node:fs"
import path from "node:path"
import { execFile } from "node:child_process"
import type { ESLint } from "eslint"
import { findESLintConfig } from "./helper"

const snippetBase = path.join(__dirname, "..", "test-data", "snippets")

// Recursively lists the files in `directory`, relative to `snippetBase`.
function getSnippetFiles(directory: string): string[] {
  const entries: Dirent[] = readdirSync(directory, { withFileTypes: true })
  let snippetPaths: string[] = []
  for (const entry of entries) {
    if (entry.isFile()) {
      const fullPath = path.join(directory, entry.name)
      snippetPaths.push(path.relative(snippetBase, fullPath))
    } else if (entry.isDirectory()) {
      const kids: string[] = getSnippetFiles(path.join(directory, entry.name))
      snippetPaths = [...snippetPaths, ...kids]
    } else {
      // eslint-disable-next-line no-console
      console.warn("unexpected file type in snapshots:", entry)
    }
  }
  return snippetPaths
}

test.each(getSnippetFiles(path.join(snippetBase, "should-error")))(
  "should error %s",
  async (snippetFile) => {
    const { warnings, errors } = await lint(snippetFile)
    expect(errors).toHaveLength(1)
    expect(warnings).toHaveLength(0)
  },
)

test.each(getSnippetFiles(path.join(snippetBase, "should-warn")))(
  "should warn %s",
  async (snippetFile) => {
    const { warnings, errors } = await lint(snippetFile)
    expect(errors).toHaveLength(0)
    expect(warnings).toHaveLength(1)
  },
)

test.each(getSnippetFiles(path.join(snippetBase, "should-pass")))(
  "should pass %s",
  async (snippetFile) => {
    const { warnings, errors } = await lint(snippetFile)
    expect(errors).toHaveLength(0)
    expect(warnings).toHaveLength(0)
  },
)

// ESLint runs in a child process: unicorn 80 loads its rules with require(), which
// jest's module sandbox cannot do for ES modules.
async function lint(snippetFile: string): Promise<{
  all: ESLint.LintResult[]
  warnings: ESLint.LintResult[]
  errors: ESLint.LintResult[]
}> {
  const fullPath = path.join(snippetBase, snippetFile)
  const eslintBin = path.join(
    path.dirname(require.resolve("eslint/package.json")),
    "bin",
    "eslint.js",
  )

  // eslint exits 1 when it reports errors, which these snippets expect
  const stdout = await new Promise<string>((resolve, reject) => {
    execFile(
      process.execPath,
      [
        eslintBin,
        "--config",
        findESLintConfig(),
        "--no-cache",
        "--format",
        "json",
        fullPath,
      ],
      { cwd: path.resolve(__dirname, ".."), maxBuffer: 10_000_000 },
      (error, out, stderr) => {
        if (error && error.code !== 1) {
          reject(new Error(`eslint failed: ${stderr || error.message}`))
        } else {
          resolve(out)
        }
      },
    )
  })

  const report = JSON.parse(stdout) as ESLint.LintResult[]
  const all = removeFilePaths(report)
  const warnings = all.filter((r) => r.warningCount > 0)
  const errors = all.filter((r) => r.errorCount > 0)
  return { all, warnings, errors }
}

function removeFilePaths(report: ESLint.LintResult[]): ESLint.LintResult[] {
  for (const p of report) p.filePath = path.relative(snippetBase, p.filePath)
  return report
}
