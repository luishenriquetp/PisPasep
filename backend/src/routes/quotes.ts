import { Router } from 'express';
import {
    getQuotesList,
    getRandomQuote,
    getByCategory,
} from '../controllers/quoteController';

const router = Router();

// GET /api/quotes/list
router.get('/list', getQuotesList);

// GET /api/quotes/random
router.get('/random', getRandomQuote);

// GET /api/quotes/category/:slug
router.get('/category/:slug', getByCategory);

export default router;