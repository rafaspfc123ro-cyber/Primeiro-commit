import { Router } from 'express'
import { NoteController } from '../controllers/note.controller.js'

const router = Router()

router.get('/', NoteController.getAll)
router.post('/', NoteController.create)
router.patch('/:id/toggle', NoteController.toggle)
router.delete('/completed', NoteController.clearCompleted)
router.delete('/:id', NoteController.remove)

export default router
