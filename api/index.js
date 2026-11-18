import app from '../server/index.js'

// Handler para Vercel Serverless Functions
export default function handler(req, res) {
  return app(req, res)
}
