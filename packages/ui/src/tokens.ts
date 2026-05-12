export interface TokenEntry {
  label: string
  merchantId: string
  name: string
  role: 'merchant' | 'admin'
  token: string
}

export const TOKENS: TokenEntry[] = [
  {
    label: 'acme — Acme Corp',
    merchantId: 'acme',
    name: 'Acme Corp',
    role: 'merchant',
    token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJtZXJjaGFudElkIjoiYWNtZSIsIm5hbWUiOiJBY21lIENvcnAiLCJpYXQiOjE3NzgzNjA3NjF9.3YZhdmamlmdhvFngFneCMfPOYRcFZtOtyQEyTnF-Tqk',
  },
  {
    label: 'globex — Globex LLC',
    merchantId: 'globex',
    name: 'Globex LLC',
    role: 'merchant',
    token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJtZXJjaGFudElkIjoiZ2xvYmV4IiwibmFtZSI6Ikdsb2JleCBMTEMiLCJpYXQiOjE3NzgzNjA3NjF9.FpoYRU2jDPKNYHm78HpSHUrt9rcn0esh7UISrfdgAog',
  },
  {
    label: 'initech — Initech Ltd',
    merchantId: 'initech',
    name: 'Initech Ltd',
    role: 'merchant',
    token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJtZXJjaGFudElkIjoiaW5pdGVjaCIsIm5hbWUiOiJJbml0ZWNoIEx0ZCIsImlhdCI6MTc3ODM2MDc2MX0.8XwU1YEe968ODto1BNfN7lKcIWItIi_nSMaNQPv1AaM',
  },
  {
    label: 'umbrella — Umbrella Co',
    merchantId: 'umbrella',
    name: 'Umbrella Co',
    role: 'merchant',
    token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJtZXJjaGFudElkIjoidW1icmVsbGEiLCJuYW1lIjoiVW1icmVsbGEgQ28iLCJpYXQiOjE3NzgzNjA3NjF9.i-NGt-GGjfMO3ZXjZ6h7f0rcoGe0ZIReMmLpZbP-t-Y',
  },
  {
    label: 'cyberdyne — Cyberdyne Systems',
    merchantId: 'cyberdyne',
    name: 'Cyberdyne Systems',
    role: 'merchant',
    token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJtZXJjaGFudElkIjoiY3liZXJkeW5lIiwibmFtZSI6IkN5YmVyZHluZSBTeXN0ZW1zIiwiaWF0IjoxNzc4MzYwNzYxfQ.2--6OeEkD9kWyuQNcnQFUTCHaUw87la_ZY1mtwmUhtg',
  },
  {
    label: 'wayne — Wayne Enterprises',
    merchantId: 'wayne',
    name: 'Wayne Enterprises',
    role: 'merchant',
    token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJtZXJjaGFudElkIjoid2F5bmUiLCJuYW1lIjoiV2F5bmUgRW50ZXJwcmlzZXMiLCJpYXQiOjE3NzgzNjA3NjF9.jsanvpg88pd-HGifKkKJ6SZF1ObjsR0Z9pq5N_WR4hI',
  },
  {
    label: 'stark — Stark Industries',
    merchantId: 'stark',
    name: 'Stark Industries',
    role: 'merchant',
    token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJtZXJjaGFudElkIjoic3RhcmsiLCJuYW1lIjoiU3RhcmsgSW5kdXN0cmllcyIsImlhdCI6MTc3ODM2MDc2MX0.58Gs-eirw3cMuMJwWzv00JsHioCAXkicBIpdspRujdc',
  },
  {
    label: 'oscorp — Oscorp Industries',
    merchantId: 'oscorp',
    name: 'Oscorp Industries',
    role: 'merchant',
    token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJtZXJjaGFudElkIjoib3Njb3JwIiwibmFtZSI6Ik9zY29ycCBJbmR1c3RyaWVzIiwiaWF0IjoxNzc4MzYwNzYxfQ.Ac1Ekzjri8Owln9NRcy4ofFaM8zmCnb1dVetWBNYSZw',
  },
  {
    label: 'aperture — Aperture Science',
    merchantId: 'aperture',
    name: 'Aperture Science',
    role: 'merchant',
    token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJtZXJjaGFudElkIjoiYXBlcnR1cmUiLCJuYW1lIjoiQXBlcnR1cmUgU2NpZW5jZSIsImlhdCI6MTc3ODM2MDc2MX0.vgbZlyVVf_GOqKB-nrl1PnWlv1Nn-ZRoNpZ5EFoiOEY',
  },
  {
    label: 'weyland — Weyland Corp',
    merchantId: 'weyland',
    name: 'Weyland Corp',
    role: 'merchant',
    token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJtZXJjaGFudElkIjoid2V5bGFuZCIsIm5hbWUiOiJXZXlsYW5kIENvcnAiLCJpYXQiOjE3NzgzNjA3NjF9.ZmdBiqnlHOE1r2vGFJHuUlGO53fT1y9GTH6XZxXtUAs',
  },
  {
    label: 'admin — Admin',
    merchantId: '*',
    name: 'Admin',
    role: 'admin',
    token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJtZXJjaGFudElkIjoiKiIsIm5hbWUiOiJBZG1pbiIsInJvbGUiOiJhZG1pbiIsImlhdCI6MTc3ODM2MDc2MX0.osV7luZzER5P04hF5_Ykt6whibW3Ea9Uxxw8nZSTRUA',
  },
]
