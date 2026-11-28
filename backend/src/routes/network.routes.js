import { Router } from 'express'
import { NetworkController } from '../controllers/network.controller.js'

const router = Router()

router.get('/', NetworkController.getInfo)

export default router
