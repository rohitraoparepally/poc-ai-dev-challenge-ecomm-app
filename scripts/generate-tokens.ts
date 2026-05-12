import jwt from 'jsonwebtoken'

const SECRET = process.env.JWT_SECRET ?? 'supersecretkey-change-in-production'

const SEEDED_MERCHANTS = [
  { merchantId: 'acme',      name: 'Acme Corp' },
  { merchantId: 'globex',    name: 'Globex LLC' },
  { merchantId: 'initech',   name: 'Initech Ltd' },
  { merchantId: 'umbrella',  name: 'Umbrella Co' },
  { merchantId: 'cyberdyne', name: 'Cyberdyne Systems' },
  { merchantId: 'wayne',     name: 'Wayne Enterprises' },
  { merchantId: 'stark',     name: 'Stark Industries' },
  { merchantId: 'oscorp',    name: 'Oscorp Industries' },
  { merchantId: 'aperture',  name: 'Aperture Science' },
  { merchantId: 'weyland',   name: 'Weyland Corp' },
]

function parseArgs(): { merchantId?: string; name?: string; admin?: boolean } {
  const args = process.argv.slice(2)
  const result: { merchantId?: string; name?: string; admin?: boolean } = {}

  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--admin') {
      result.admin = true
    } else if (args[i] === '--merchantId' && args[i + 1]) {
      result.merchantId = args[++i]
    } else if (args[i] === '--name' && args[i + 1]) {
      result.name = args[++i]
    }
  }

  return result
}

function mintToken(payload: object): string {
  return jwt.sign(payload, SECRET)
}

function printToken(label: string, token: string): void {
  console.log(`\n${label}`)
  console.log(`  ${token}`)
}

const args = parseArgs()

if (args.admin) {
  const token = mintToken({ merchantId: '*', name: 'Admin', role: 'admin' })
  printToken('Admin token:', token)
  console.log('\nUsage: Authorization: Bearer <token>')
} else if (args.merchantId) {
  if (!args.name) {
    console.error('Error: --name is required when --merchantId is provided')
    process.exit(1)
  }
  const token = mintToken({ merchantId: args.merchantId, name: args.name })
  printToken(`Token for ${args.merchantId} (${args.name}):`, token)
  console.log('\nUsage: Authorization: Bearer <token>')
} else {
  console.log('=== Tokens for all seeded merchants ===')
  console.log(`JWT_SECRET: ${SECRET}\n`)
  for (const merchant of SEEDED_MERCHANTS) {
    const token = mintToken(merchant)
    printToken(`${merchant.merchantId} — ${merchant.name}:`, token)
  }
  const adminToken = mintToken({ merchantId: '*', name: 'Admin', role: 'admin' })
  printToken('admin:', adminToken)
  console.log('\nUsage: Authorization: Bearer <token>')
  console.log('\nExamples:')
  console.log('  pnpm generate-token --merchantId acme --name "Acme Corp"')
  console.log('  pnpm generate-token --admin')
}
