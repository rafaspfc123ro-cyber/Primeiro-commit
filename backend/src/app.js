import express from 'express'
import cors from 'cors'
import path from 'node:path'
import fs from 'node:fs'
import { fileURLToPath } from 'node:url'
import apiRoutes from './routes/index.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const app = express()

app.use(cors())
app.use(express.json())

// Rotas da API
app.use('/api', apiRoutes)

// Servir arquivos estáticos do frontend (produção / build unificado)
const distCandidates = [
  path.resolve(__dirname, '../../frontend/dist'),
  path.resolve(__dirname, '../../../dist'),
]

const distPath = distCandidates.find((dir) => fs.existsSync(dir))

if (distPath) {
  app.use(express.static(distPath))
  // Fallback SPA para o Vue Router em rotas não-API (Express 5 syntax)
  app.get('{*splat}', (req, res, next) => {
    if (req.path.startsWith('/api')) return next()
    res.sendFile(path.join(distPath, 'index.html'))
  })
}

export default app
export { app }
