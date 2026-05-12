import * as fs from 'fs'
import * as path from 'path'

type Item = Record<string, unknown>
type QueryResult = { Items: Item[]; Count: number }

const FLUSH_DEBOUNCE_MS = 50

function removeUndefined(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(removeUndefined)
  }
  if (value !== null && typeof value === 'object') {
    const out: Record<string, unknown> = {}
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (v === undefined) continue
      out[k] = removeUndefined(v)
    }
    return out
  }
  return value
}

function key(pk: unknown, sk: unknown): string {
  return `${String(pk)}|${String(sk)}`
}

export class MemoryDocClient {
  private items = new Map<string, Item>()
  private dataFile: string
  private flushTimer: NodeJS.Timeout | null = null
  private flushing: Promise<void> | null = null

  constructor() {
    this.dataFile = process.env.DATA_FILE ?? path.join(process.cwd(), 'data', 'ecomm.json')
    this.load()
    process.on('beforeExit', () => {
      this.flushSync()
    })
    process.on('SIGINT', () => {
      this.flushSync()
      process.exit(0)
    })
  }

  private load(): void {
    if (!fs.existsSync(this.dataFile)) return
    try {
      const raw = fs.readFileSync(this.dataFile, 'utf8')
      const arr = JSON.parse(raw) as Item[]
      for (const item of arr) {
        this.items.set(key(item['PK'], item['SK']), item)
      }
    } catch (err) {
      console.warn(
        `[memoryDocClient] Could not load ${this.dataFile} (${(err as Error).message}); starting empty.`,
      )
    }
  }

  private scheduleFlush(): void {
    if (this.flushTimer) clearTimeout(this.flushTimer)
    this.flushTimer = setTimeout(() => {
      this.flushTimer = null
      this.flushSync()
    }, FLUSH_DEBOUNCE_MS)
  }

  private flushSync(): void {
    const dir = path.dirname(this.dataFile)
    fs.mkdirSync(dir, { recursive: true })
    const tmp = `${this.dataFile}.tmp`
    fs.writeFileSync(tmp, JSON.stringify([...this.items.values()], null, 2))
    fs.renameSync(tmp, this.dataFile)
  }

  async flush(): Promise<void> {
    if (this.flushTimer) {
      clearTimeout(this.flushTimer)
      this.flushTimer = null
    }
    this.flushSync()
    await this.flushing
  }

  async send(cmd: { constructor: { name: string }; input: Record<string, unknown> }): Promise<unknown> {
    const name = cmd.constructor.name
    const input = cmd.input

    switch (name) {
      case 'GetCommand':
        return this.get(input)
      case 'PutCommand':
        return this.put(input)
      case 'UpdateCommand':
        return this.update(input)
      case 'QueryCommand':
        return this.query(input)
      case 'CreateTableCommand':
      case 'DeleteTableCommand':
        return {}
      default:
        throw new Error(`MemoryDocClient: unsupported command ${name}`)
    }
  }

  private clone(item: Item): Item {
    return JSON.parse(JSON.stringify(item)) as Item
  }

  private get(input: Record<string, unknown>): { Item: Item | undefined } {
    const k = input['Key'] as { PK: unknown; SK: unknown }
    const item = this.items.get(key(k.PK, k.SK))
    return { Item: item ? this.clone(item) : undefined }
  }

  private put(input: Record<string, unknown>): Record<string, never> {
    const item = removeUndefined(input['Item']) as Item
    this.items.set(key(item['PK'], item['SK']), item)
    this.scheduleFlush()
    return {}
  }

  private update(input: Record<string, unknown>): Record<string, never> {
    const k = input['Key'] as { PK: unknown; SK: unknown }
    const expr = String(input['UpdateExpression'] ?? '').trim()
    const names = (input['ExpressionAttributeNames'] as Record<string, string>) ?? {}
    const values = (input['ExpressionAttributeValues'] as Record<string, unknown>) ?? {}

    const match = expr.match(/^SET\s+(.+)$/i)
    if (!match) {
      throw new Error(`MemoryDocClient: UpdateExpression "${expr}" not supported (SET only)`)
    }

    const assignments = match[1].split(',').map((s) => s.trim())
    const id = key(k.PK, k.SK)
    const existing = this.items.get(id) ?? { ...k }

    for (const assign of assignments) {
      const [lhs, rhs] = assign.split('=').map((s) => s.trim())
      const attr = lhs.startsWith('#') ? names[lhs] : lhs
      const val = rhs.startsWith(':') ? values[rhs] : rhs
      if (!attr) throw new Error(`MemoryDocClient: unresolved attribute name "${lhs}"`)
      ;(existing as Record<string, unknown>)[attr] = val
    }

    this.items.set(id, existing as Item)
    this.scheduleFlush()
    return {}
  }

  private query(input: Record<string, unknown>): QueryResult {
    const keyExpr = String(input['KeyConditionExpression'] ?? '')
    const filterExpr = input['FilterExpression'] as string | undefined
    const names = (input['ExpressionAttributeNames'] as Record<string, string>) ?? {}
    const values = (input['ExpressionAttributeValues'] as Record<string, unknown>) ?? {}
    const indexName = input['IndexName'] as string | undefined

    let matches: Item[] = []

    if (indexName === 'byType' && /#type\s*=\s*:type/.test(keyExpr)) {
      const typeAttr = names['#type'] ?? 'type'
      const wanted = values[':type']
      matches = [...this.items.values()].filter((it) => it[typeAttr] === wanted)
    } else if (/PK\s*=\s*:pk\s+AND\s+begins_with\(SK,\s*:skPrefix\)/i.test(keyExpr)) {
      const pk = values[':pk']
      const prefix = String(values[':skPrefix'] ?? '')
      matches = [...this.items.values()].filter(
        (it) => it['PK'] === pk && String(it['SK'] ?? '').startsWith(prefix),
      )
    } else {
      throw new Error(`MemoryDocClient: KeyConditionExpression "${keyExpr}" not supported`)
    }

    if (filterExpr) {
      const containsMatch = filterExpr.match(/contains\(\s*(#\w+|\w+)\s*,\s*(:\w+)\s*\)/)
      if (!containsMatch) {
        throw new Error(`MemoryDocClient: FilterExpression "${filterExpr}" not supported`)
      }
      const [, lhs, rhs] = containsMatch
      const attr = lhs.startsWith('#') ? names[lhs] : lhs
      const needle = String(values[rhs] ?? '')
      matches = matches.filter((it) => String(it[attr] ?? '').includes(needle))
    }

    return { Items: matches.map((item) => this.clone(item)), Count: matches.length }
  }
}
