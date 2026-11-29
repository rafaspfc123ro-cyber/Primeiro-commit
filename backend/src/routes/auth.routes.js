import { Router } from 'express'
import { AuthController } from '../controllers/auth.controller.js'
import { requireAuth, requireMaster } from '../middlewares/auth.middleware.js'

const router = Router()

router.get('/status', AuthController.hasAnyUser)
router.post('/register', AuthController.register)
router.post('/login', AuthController.login)
router.get('/me', requireAuth, AuthController.me)
router.post('/logout', requireAuth, AuthController.logout)

// Gestão exclusiva do usuário Master
router.get('/users', requireAuth, requireMaster, AuthController.listUsers)
router.put('/users/:id', requireAuth, requireMaster, AuthController.updateUser)
router.delete('/users/:id', requireAuth, requireMaster, AuthController.deleteUser)

export default router
