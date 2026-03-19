import { Request, Response } from 'express';
import { supabase } from '../services/supabaseClient';
import { QuoteWithRelations } from '../types';

// Cache em memória simples
const cache: Record<string, { data: any; timestamp: number; ttl?: number }> = {};
const CACHE_TTL = 3600000; // 1 hora em ms

function getFromCache(key: string) {
    const cached = cache[key];
    if (cached && Date.now() - cached.timestamp < (cached.ttl || CACHE_TTL)) {
        console.log(`✅ Cache hit: ${key}`);
        return cached.data;
    }
    if (cached) delete cache[key];
    return null;
}

function setInCache(key: string, data: any, ttlMs: number = CACHE_TTL) {
    cache[key] = { data, timestamp: Date.now(), ttl: ttlMs };
}

// GET /api/quotes/list
export async function getQuotesList(req: Request, res: Response) {
    try {
        const limit = Math.min(parseInt(req.query.limit as string) || 20, 100);
        const offset = Math.max(parseInt(req.query.offset as string) || 0, 0);
        const language = req.query.language as string || 'pt';

        const cacheKey = `quotes_list_${language}_${limit}_${offset}`;
        const cached = getFromCache(cacheKey);

        if (cached) {
            return res.json(cached);
        }

        // Fetch do Supabase com relacionamentos
        const { data, error, count } = await supabase
            .from('quotes')
            .select(`
        *,
        author:author_id(name, bio, period),
        category:category_id(name, slug, icon)
      `, { count: 'exact' })
            .eq('language', language)
            .order('created_at', { ascending: false })
            .range(offset, offset + limit - 1);

        if (error) {
            throw error;
        }

        const response = {
            data,
            count,
            limit,
            offset,
        };

        setInCache(cacheKey, response);
        res.json(response);
    } catch (error: any) {
        console.error('Error fetching quotes:', error);
        res.status(500).json({ error: error.message });
    }
}

// GET /api/quotes/random
export async function getRandomQuote(req: Request, res: Response) {
    try {
        const category = req.query.category as string;
        const language = req.query.language as string || 'pt';

        // Primeiro, contar total de quotes
        let countQuery = supabase
            .from('quotes')
            .select('id', { count: 'exact', head: true })
            .eq('language', language);

        if (category) {
            countQuery = countQuery.eq('category.slug', category);
        }

        const { count } = await countQuery;

        if (!count || count === 0) {
            return res.json({ data: null, message: 'No quotes available' });
        }

        // Gerar offset aleatório
        const randomOffset = Math.floor(Math.random() * count);

        // Buscar quote no offset aleatório
        let query = supabase
            .from('quotes')
            .select(`
        *,
        author:author_id(name, bio, period),
        category:category_id(name, slug, icon)
      `)
            .eq('language', language);

        if (category) {
            query = query.eq('category.slug', category);
        }

        const { data, error } = await query
            .order('id', { ascending: true })
            .range(randomOffset, randomOffset)
            .single();

        if (error) {
            throw error;
        }

        const response = { data };
        res.json(response);
    } catch (error: any) {
        console.error('Error fetching random quote:', error);
        res.status(500).json({ error: error.message });
    }
}

// GET /api/quotes/category/:slug
export async function getByCategory(req: Request, res: Response) {
    try {
        const { slug } = req.params;
        const limit = Math.min(parseInt(req.query.limit as string) || 20, 100);
        const offset = Math.max(parseInt(req.query.offset as string) || 0, 0);
        const language = req.query.language as string || 'pt';

        const cacheKey = `quotes_category_${slug}_${language}_${limit}_${offset}`;
        const cached = getFromCache(cacheKey);

        if (cached) {
            return res.json(cached);
        }

        // Validar que categoria existe
        const { data: category, error: categoryError } = await supabase
            .from('categories')
            .select('id')
            .eq('slug', slug)
            .single();

        if (categoryError || !category) {
            return res.status(404).json({ error: 'Category not found' });
        }

        // Fetch quotes da categoria
        const { data, error, count } = await supabase
            .from('quotes')
            .select(`
        *,
        author:author_id(name, bio, period),
        category:category_id(name, slug, icon)
      `, { count: 'exact' })
            .eq('language', language)
            .eq('category_id', category.id)
            .order('created_at', { ascending: false })
            .range(offset, offset + limit - 1);

        if (error) {
            throw error;
        }

        const response = {
            data,
            count,
            limit,
            offset,
        };

        setInCache(cacheKey, response);
        res.json(response);
    } catch (error: any) {
        console.error('Error fetching category quotes:', error);
        res.status(500).json({ error: error.message });
    }
}