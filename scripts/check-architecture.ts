import { readdirSync, readFileSync } from 'node:fs'
import { dirname, join, relative } from 'node:path'
import ts from 'typescript'

const root = process.cwd()

interface Rule {
  name: string
  from: string
  deny: string[]
  message: string
}

const rules: Rule[] = [
  {
    name: 'ui-no-direct-db',
    from: 'docs/.vitepress',
    deny: ['dexie', 'src/storage/database'],
    message: 'UI 层必须经 @/storage Repository 访问 IndexedDB'
  },
  {
    name: 'domain-no-storage',
    from: 'src/domain',
    deny: ['src/storage'],
    message: '领域层不得依赖持久化层'
  },
  {
    name: 'content-no-domain-storage',
    from: 'src/content',
    deny: ['src/domain', 'src/storage'],
    message: '内容层不得依赖业务规则或持久化层'
  },
  {
    name: 'storage-no-domain',
    from: 'src/storage',
    deny: ['src/domain'],
    message: '存储层不得依赖业务规则'
  },
  {
    name: 'utils-no-upper',
    from: 'src/utils',
    deny: ['src/content', 'src/domain', 'src/storage'],
    message: '工具层不得依赖上层模块'
  }
]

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

function vueScriptBlock(source: string): string {
  const match =
    source.match(/<script\b[^>]*\blang="ts"[^>]*>([\s\S]*?)<\/script>/i) ??
    source.match(/<script\b[^>]*>([\s\S]*?)<\/script>/i)
  return match?.[1] ?? ''
}

function importSpecifiers(source: string, filePath: string): string[] {
  const isVue = filePath.endsWith('.vue')
  const text = isVue ? vueScriptBlock(source) : source
  const sourceFile = ts.createSourceFile(
    filePath,
    text,
    ts.ScriptTarget.Latest,
    true,
    isVue ? ts.ScriptKind.JS : ts.ScriptKind.TS
  )
  const specs: string[] = []

  function visit(node: ts.Node) {
    if (ts.isImportDeclaration(node) && ts.isStringLiteral(node.moduleSpecifier)) {
      specs.push(node.moduleSpecifier.text)
    } else if (
      ts.isExportDeclaration(node) &&
      node.moduleSpecifier &&
      ts.isStringLiteral(node.moduleSpecifier)
    ) {
      specs.push(node.moduleSpecifier.text)
    }
    ts.forEachChild(node, visit)
  }

  visit(sourceFile)
  return specs
}

function normalize(p: string): string {
  return p.replace(/\\/g, '/').replace(/\.(ts|mts|js|json|vue)$/, '').replace(/\/index$/, '')
}

function resolveSpecifier(spec: string, fromFile: string): string | null {
  if (spec.startsWith('@/')) return normalize(spec.slice(2))
  if (spec.startsWith('.')) {
    const absolute = join(dirname(fromFile), spec)
    return normalize(relative(root, absolute)) || null
  }
  return normalize(spec)
}

function isDenied(resolved: string, deny: string[]): boolean {
  return deny.some((target) =>
    target.includes('/')
      ? resolved === target || resolved.startsWith(`${target}/`)
      : resolved === target
  )
}

const violations: string[] = []
const files = [...sourceFiles(join(root, 'src')), ...sourceFiles(join(root, 'docs/.vitepress'))]

for (const file of files) {
  const rel = normalize(relative(root, file))
  const applicable = rules.filter((rule) => rel === rule.from || rel.startsWith(`${rule.from}/`))
  if (applicable.length === 0) continue

  const source = readFileSync(file, 'utf8')
  for (const spec of importSpecifiers(source, file)) {
    const resolved = resolveSpecifier(spec, file)
    if (resolved === null) continue
    for (const rule of applicable) {
      if (isDenied(resolved, rule.deny)) {
        violations.push(`${rule.name}: ${rel} 引用了 ${spec}（${rule.message}）`)
      }
    }
  }
}

if (violations.length > 0) {
  console.error('架构分层校验失败：')
  for (const violation of violations) console.error(`  - ${violation}`)
  process.exit(1)
}

console.log(`架构分层校验通过（${files.length} 个源文件）`)
