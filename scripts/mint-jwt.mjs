// Prints a PostgREST JWT for a role: node scripts/mint-jwt.mjs anon|service_role  (env PGRST_JWT_SECRET).
// Replaces the Supabase anon/service keys after the database moved to our server.
import { createHmac } from 'node:crypto'
const role = process.argv[2]
const secret = process.env.PGRST_JWT_SECRET
if (!['anon', 'service_role'].includes(role) || !secret) { console.error('usage: PGRST_JWT_SECRET=... node scripts/mint-jwt.mjs anon|service_role'); process.exit(1) }
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url')
const body = b64({ alg: 'HS256', typ: 'JWT' }) + '.' + b64({ role, iss: 'specvane', iat: 1764460800 })
process.stdout.write(body + '.' + createHmac('sha256', secret).update(body).digest('base64url'))
