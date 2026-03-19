import { Router } from 'express';
import { syncZenquotes } from '../controllers/syncController';

const router = Router();

// POST /api/sync/zenquotes
router.post('/zenquotes', syncZenquotes);

export default router;