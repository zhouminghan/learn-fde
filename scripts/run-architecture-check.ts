import { readdirSync, readFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import { checkArchitecture, detectCycles } from './check-architecture'

const root = process.cwd()

function sourceFiles(directory: string): string[] {
  const result: string[] = []
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name === '.git' || entry.name === 'dist') continue
    const path = join(directory, entry.name)
    if (entry.isDirectory()) result.push(...sourceFiles(path))
    else if (/\.(ts|mts|vue)$/.test(entry.name)) result.push(path)
  }
  return result
}

const files = [
  ...sourceFiles(join(root, 'src')),
  ...sourceFiles(join(root, 'docs/.vitepress'))
]

const targets = files.map((file) => ({
  relPath: relative(root, file),
  source: readFileSync(file, 'utf8')
}))

const ruleViolations = checkArchitecture(targets)
const cycleViolations = detectCycles(targets).map((cycle) => `cycle: ${cycle}`)
const violations = [...ruleViolations, ...cycleViolations]

if (violations.length > 0) {
  console.error('架构校验失败：')
  for (const violation of violations) console.error(`  - ${violation}`)
  process.exit(1)
}

console.log(`架构校验通过（${files.length} 个源文件）`)

