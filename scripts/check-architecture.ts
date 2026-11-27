import { posix } from 'node:path'
import ts from 'typescript'

export interface ArchitectureFile {
  relPath: string
  source: string
}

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

function normalize(p: string): string {
  return p
    .replace(/\\/g, '/')
    .replace(/\.(ts|mts|js|json|vue)$/, '')
    .replace(/\/index$/, '')
}

function vueScriptBlock(source: string): string {
  const match =
    source.match(/<script\b[^>]*\blang="ts"[^>]*>([\s\S]*?)<\/script>/i) ??
    source.match(/<script\b[^>]*>([\s\S]*?)<\/script>/i)
  return match?.[1] ?? ''
}

function importSpecifiers(source: string, relPath: string): string[] {
  const isVue = relPath.endsWith('.vue')
  const text = isVue ? vueScriptBlock(source) : source
  const sourceFile = ts.createSourceFile(
    relPath,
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
    } else if (
      ts.isCallExpression(node) &&
      node.expression.kind === ts.SyntaxKind.ImportKeyword &&
      node.arguments.length === 1 &&
      ts.isStringLiteral(node.arguments[0])
    ) {
      specs.push(node.arguments[0].text)
    }
    ts.forEachChild(node, visit)
  }

  visit(sourceFile)
  return specs
}

function resolveSpecifier(spec: string, fromRel: string): string | null {
  if (spec.startsWith('@/')) return normalize(`src/${spec.slice(2)}`)
  if (spec.startsWith('.')) {
    const joined = posix.normalize(posix.join(posix.dirname(fromRel), spec))
    return normalize(joined) || null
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

export function checkArchitecture(files: ArchitectureFile[]): string[] {
  const violations: string[] = []

  for (const file of files) {
    const rel = normalize(file.relPath)
    const applicable = rules.filter(
      (rule) => rel === rule.from || rel.startsWith(`${rule.from}/`)
    )
    if (applicable.length === 0) continue

    for (const spec of importSpecifiers(file.source, rel)) {
      const resolved = resolveSpecifier(spec, rel)
      if (resolved === null) continue
      for (const rule of applicable) {
        if (isDenied(resolved, rule.deny)) {
          violations.push(`${rule.name}: ${rel} 引用了 ${spec}（${rule.message}）`)
        }
      }
    }
  }

  return violations
}

export function detectCycles(files: ArchitectureFile[]): string[] {
  const nodes = new Set(files.map((file) => normalize(file.relPath)))
  const graph = new Map<string, string[]>()

  for (const file of files) {
    const from = normalize(file.relPath)
    const edges = new Set<string>()
    for (const spec of importSpecifiers(file.source, from)) {
      const resolved = resolveSpecifier(spec, from)
      if (resolved && resolved !== from && nodes.has(resolved)) edges.add(resolved)
    }
    graph.set(from, [...edges])
  }

  const cycles: string[] = []
  const visiting = new Set<string>()
  const visited = new Set<string>()
  const stack: string[] = []

  function dfs(node: string) {
    if (visiting.has(node)) {
      const start = stack.indexOf(node)
      if (start >= 0) cycles.push([...stack.slice(start), node].join(' -> '))
      return
    }
    if (visited.has(node)) return

    visiting.add(node)
    stack.push(node)
    for (const next of graph.get(node) ?? []) dfs(next)
    stack.pop()
    visiting.delete(node)
    visited.add(node)
  }

  for (const node of nodes) dfs(node)
  return [...new Set(cycles)]
}

