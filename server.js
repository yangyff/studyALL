import 'dotenv/config'
import express from 'express'
import { MongoClient } from 'mongodb'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'

const __dirname = dirname(fileURLToPath(import.meta.url))

const PORT = process.env.PORT || 3000
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017'
const DB_NAME = process.env.DB_NAME || 'study_progress'
// Single-user: fixed user id. Can later be extended to multi-user with auth.
const USER_ID = process.env.USER_ID || 'default'

let db

async function connectDB() {
  const client = new MongoClient(MONGODB_URI)
  await client.connect()
  db = client.db(DB_NAME)
  await db.collection('progress').createIndex({ userId: 1 }, { unique: true })
  console.log(`[DB] Connected to MongoDB: ${DB_NAME}`)
}

const app = express()
app.use(express.json({ limit: '2mb' }))

// Serve production frontend
app.use(express.static(join(__dirname, 'dist')))

// GET /api/progress — return all progress for the user
app.get('/api/progress', async (req, res) => {
  try {
    const doc = await db.collection('progress').findOne({ userId: USER_ID })
    if (!doc) return res.json(null)
    const { userId: _u, _id, ...data } = doc
    res.json(data)
  } catch (e) {
    res.status(500).json({ error: e.message })
  }
})

// PUT /api/progress/:storeKey — upsert one store's data
// storeKey: jp | n2 | drums | launchpad
app.put('/api/progress/:storeKey', async (req, res) => {
  const { storeKey } = req.params
  const allowed = ['jp', 'n2', 'drums', 'launchpad']
  if (!allowed.includes(storeKey)) {
    return res.status(400).json({ error: 'unknown storeKey' })
  }
  try {
    await db.collection('progress').updateOne(
      { userId: USER_ID },
      { $set: { [storeKey]: req.body } },
      { upsert: true }
    )
    res.json({ ok: true })
  } catch (e) {
    res.status(500).json({ error: e.message })
  }
})

// SPA fallback — all non-API routes serve index.html
app.get('*', (req, res) => {
  res.sendFile(join(__dirname, 'dist', 'index.html'))
})

connectDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`[Server] http://localhost:${PORT}`)
    })
  })
  .catch(err => {
    console.error('[DB] Connection failed:', err)
    process.exit(1)
  })
