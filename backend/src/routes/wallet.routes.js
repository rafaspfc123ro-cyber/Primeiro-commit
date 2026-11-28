import { Router } from 'express'
import { WalletController } from '../controllers/wallet.controller.js'

const router = Router()

router.get('/', WalletController.getAll)
router.post('/', WalletController.create)
router.delete('/:id', WalletController.remove)

export default router
