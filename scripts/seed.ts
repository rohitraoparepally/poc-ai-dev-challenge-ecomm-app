import { DynamoDBClient, CreateTableCommand } from "@aws-sdk/client-dynamodb"
import { PutCommand, GetCommand } from "@aws-sdk/lib-dynamodb"
import { randomUUID } from "crypto"
import "dotenv/config"

const DOCKER_MODE = process.env.DOCKER_MODE !== "false"
const ENDPOINT = process.env.DYNAMODB_ENDPOINT ?? "http://localhost:8000"
const TABLE_NAME = process.env.TABLE_NAME ?? "ecomm"

const raw = new DynamoDBClient({
  region: "us-east-1",
  endpoint: ENDPOINT,
  credentials: { accessKeyId: "local", secretAccessKey: "local" },
})

const MERCHANTS = [
  { id: "acme", name: "Acme Corp", email: "contact@acme.example.com" },
  { id: "globex", name: "Globex LLC", email: "info@globex.example.com" },
  { id: "initech", name: "Initech Ltd", email: "hello@initech.example.com" },
  { id: "umbrella", name: "Umbrella Co", email: "ops@umbrella.example.com" },
  {
    id: "cyberdyne",
    name: "Cyberdyne Systems",
    email: "sales@cyberdyne.example.com",
  },
  {
    id: "wayne",
    name: "Wayne Enterprises",
    email: "contact@wayne.example.com",
  },
  { id: "stark", name: "Stark Industries", email: "info@stark.example.com" },
  {
    id: "oscorp",
    name: "Oscorp Industries",
    email: "hello@oscorp.example.com",
  },
  {
    id: "aperture",
    name: "Aperture Science",
    email: "science@aperture.example.com",
  },
  { id: "weyland", name: "Weyland Corp", email: "contact@weyland.example.com" },
]

const PRODUCT_POOL = [
  {
    name: "Widget Pro",
    description: "High-performance widget",
    price: 29.99,
    stock: 200,
  },
  {
    name: "Widget Lite",
    description: "Budget-friendly widget",
    price: 9.99,
    stock: 500,
  },
  {
    name: "Gadget X1",
    description: "Compact gadget for everyday use",
    price: 49.99,
    stock: 150,
  },
  {
    name: "Gadget X2",
    description: "Upgraded gadget with extras",
    price: 79.99,
    stock: 100,
  },
  {
    name: "Gadget X3 Pro",
    description: "Premium gadget, top of the line",
    price: 149.99,
    stock: 50,
  },
  {
    name: "Doohickey Basic",
    description: "Standard doohickey",
    price: 5.49,
    stock: 1000,
  },
  {
    name: "Doohickey Plus",
    description: "Enhanced doohickey",
    price: 12.99,
    stock: 300,
  },
  {
    name: "Thingamajig A",
    description: "Versatile thingamajig",
    price: 19.99,
    stock: 250,
  },
  {
    name: "Thingamajig B",
    description: "Heavy-duty thingamajig",
    price: 34.99,
    stock: 120,
  },
  {
    name: "Gizmo Standard",
    description: "Reliable standard gizmo",
    price: 24.99,
    stock: 180,
  },
  {
    name: "Gizmo Advanced",
    description: "Advanced gizmo with smart features",
    price: 59.99,
    stock: 75,
  },
  {
    name: "Component Alpha",
    description: "Core component alpha series",
    price: 8.99,
    stock: 600,
  },
  {
    name: "Component Beta",
    description: "Core component beta series",
    price: 14.99,
    stock: 400,
  },
  {
    name: "Component Gamma",
    description: "Core component gamma series",
    price: 22.99,
    stock: 220,
  },
  {
    name: "Module One",
    description: "Plug-and-play module",
    price: 39.99,
    stock: 90,
  },
  {
    name: "Module Two",
    description: "Dual-channel module",
    price: 54.99,
    stock: 60,
  },
  {
    name: "Module Three",
    description: "Triple-core module",
    price: 74.99,
    stock: 40,
  },
  {
    name: "Kit Starter",
    description: "Starter kit bundle",
    price: 99.99,
    stock: 35,
  },
  {
    name: "Kit Professional",
    description: "Professional kit bundle",
    price: 199.99,
    stock: 20,
  },
  {
    name: "Kit Enterprise",
    description: "Enterprise kit bundle",
    price: 499.99,
    stock: 10,
  },
]

async function createTable(): Promise<void> {
  try {
    await raw.send(
      new CreateTableCommand({
        TableName: TABLE_NAME,
        BillingMode: "PAY_PER_REQUEST",
        AttributeDefinitions: [
          { AttributeName: "PK", AttributeType: "S" },
          { AttributeName: "SK", AttributeType: "S" },
          { AttributeName: "type", AttributeType: "S" },
        ],
        KeySchema: [
          { AttributeName: "PK", KeyType: "HASH" },
          { AttributeName: "SK", KeyType: "RANGE" },
        ],
        GlobalSecondaryIndexes: [
          {
            IndexName: "byType",
            KeySchema: [{ AttributeName: "type", KeyType: "HASH" }],
            Projection: { ProjectionType: "ALL" },
          },
        ],
      }),
    )
    console.log(`Table "${TABLE_NAME}" created`)
  } catch (err: unknown) {
    if ((err as { name?: string }).name === "ResourceInUseException") {
      console.log(`Table "${TABLE_NAME}" already exists — skipping`)
    } else {
      throw err
    }
  }
}

async function isAlreadySeeded(): Promise<boolean> {
  const result = await raw.send(
    new GetCommand({
      TableName: TABLE_NAME,
      Key: { PK: "SEED", SK: "COMPLETE" },
    }),
  )
  return !!result.Item
}

async function markSeeded(): Promise<void> {
  await raw.send(
    new PutCommand({
      TableName: TABLE_NAME,
      Item: { PK: "SEED", SK: "COMPLETE", seededAt: new Date().toISOString() },
    }),
  )
}

async function seed(): Promise<void> {
  if (DOCKER_MODE) {
    await createTable()
  }

  if (await isAlreadySeeded()) {
    console.log("Data already seeded — skipping")
    return
  }

  const seededProductIds: Record<string, string[]> = {}

  for (const merchant of MERCHANTS) {
    await raw.send(
      new PutCommand({
        TableName: TABLE_NAME,
        Item: {
          PK: `MERCHANT#${merchant.id}`,
          SK: "METADATA",
          type: "merchant",
          merchantId: merchant.id,
          name: merchant.name,
          email: merchant.email,
          status: "active",
          createdAt: new Date().toISOString(),
        },
      }),
    )

    seededProductIds[merchant.id] = []

    for (const template of PRODUCT_POOL) {
      const productId = randomUUID()
      seededProductIds[merchant.id].push(productId)
      await raw.send(
        new PutCommand({
          TableName: TABLE_NAME,
          Item: {
            PK: `MERCHANT#${merchant.id}`,
            SK: `PRODUCT#${productId}`,
            type: "product",
            productId,
            merchantId: merchant.id,
            name: template.name,
            description: template.description,
            price: template.price,
            stock: template.stock,
            createdAt: new Date().toISOString(),
          },
        }),
      )
    }

    for (let i = 0; i < 5; i++) {
      const orderId = randomUUID()
      const productId = seededProductIds[merchant.id][i % PRODUCT_POOL.length]
      const product = PRODUCT_POOL[i % PRODUCT_POOL.length]
      const quantity = (i % 3) + 1
      const unitPrice = product.price
      const lineTotal = Math.round(unitPrice * quantity * 100) / 100
      const subtotal = lineTotal
      const tax = Math.round(subtotal * 0.1 * 100) / 100
      const totalPrice = Math.round((subtotal + tax) * 100) / 100
      await raw.send(
        new PutCommand({
          TableName: TABLE_NAME,
          Item: {
            PK: `MERCHANT#${merchant.id}`,
            SK: `ORDER#${orderId}`,
            type: "order",
            orderId,
            merchantId: merchant.id,
            customer: {
              name: `Test Customer ${i + 1}`,
              email: `customer${i + 1}@example.com`,
              address: {
                street: `${100 + i} Main St`,
                city: "Springfield",
                state: "IL",
                zip: "62701",
                country: "US",
              },
            },
            lineItems: [
              {
                productId,
                productName: product.name,
                quantity,
                unitPrice,
                lineTotal,
              },
            ],
            subtotal,
            tax,
            totalPrice,
            createdAt: new Date().toISOString(),
          },
        }),
      )
    }

    console.log(`Seeded merchant: ${merchant.id} (20 products, 5 orders)`)
  }

  await markSeeded()
  console.log(
    `\nSeed complete. Total items: ${MERCHANTS.length * (1 + 20 + 5)}`,
  )
  console.log(`\nMerchant IDs for testing:`)
  MERCHANTS.forEach((m) => console.log(`  ${m.id} — ${m.name}`))
}

seed()
  .then(async () => {
    await raw.flush?.()
  })
  .catch(async (err) => {
    console.error("Seed failed:", err)
    await raw.flush?.()
    process.exit(1)
  })
