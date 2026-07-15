import { Router } from 'express'
import { optimize } from '../controllers/basketController.js'
import { requireAuth } from '../middleware/auth.js'

const router = Router()

router.post('/optimize', requireAuth, optimize)

export default router
