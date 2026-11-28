import app from '../backend/src/app.js'

// Handler para Vercel Serverless Functions
export default function handler(req, res) {
  return app(req, res)
}
