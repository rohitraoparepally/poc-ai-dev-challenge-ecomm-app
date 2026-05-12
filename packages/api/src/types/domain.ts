export interface Merchant {
  merchantId: string
  name: string
  email: string
  status: 'active' | 'suspended'
  createdAt: string
}

export interface Product {
  productId: string
  merchantId: string
  name: string
  description: string
  price: number
  stock: number
  createdAt: string
}

export interface CustomerAddress {
  street: string
  city: string
  state: string
  zip: string
  country: string
}

export interface Customer {
  name: string
  email: string
  address: CustomerAddress
}

export interface OrderLineItem {
  productId: string
  productName: string
  quantity: number
  unitPrice: number
  lineTotal: number
}

export interface Order {
  orderId: string
  merchantId: string
  customer: Customer
  lineItems: OrderLineItem[]
  subtotal: number
  tax: number
  totalPrice: number
  createdAt: string
}

export interface PlaceOrderLineItem {
  productId: string
  quantity: number
}

export interface PlaceOrderBody {
  customer: Customer
  lineItems: PlaceOrderLineItem[]
}

export interface JwtPayload {
  merchantId: string
  name: string
  role?: string
}
