import { Request, Response } from 'express';
import { supabase } from '../services/supabaseClient';
import { QuoteWithRelations } from '../types';

import { CATEGORY_NAME_MAP } from '../utils/constants';
import { loadQuotesFromFile, LocalQuote } from '../services/zenquotesService'; // Importar o serviço de quotes locais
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
};

/**
 * Helper para formatar citações do JSON local para o formato esperado pelo Frontend
 */
function formatLocalQuote(localQuote: LocalQuote) {
    return {
        id: Math.floor(Math.random() * -10000), // ID negativo para não conflitar
        text: localQuote.text,
        author: { name: localQuote.author },
        category: {
            name: CATEGORY_NAME_MAP[localQuote.category] || localQuote.category,
            slug: localQuote.category,
            icon: '📜'
        },
        language: 'pt',
        created_at: new Date().toISOString()
    };
}

// GET /api/quotes/list
export async function getQuotesList(req: Request, res: Response) {
    const limit = Math.min(parseInt(req.query.limit as string) || 20, 100);
    const offset = Math.max(parseInt(req.query.offset as string) || 0, 0);
    const language = req.query.language as string || 'pt';

    try {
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

        if (error || !data) {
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
        console.error('❌ Error fetching quotes list from Supabase:', error);

        // Fallback para lista
        try {
            const localQuotes = loadQuotesFromFile();

            // Agrupar por categoria e pegar 2 de cada
            const categoriesMap = new Map<string, LocalQuote[]>();
            localQuotes.forEach(q => {
                const list = categoriesMap.get(q.category) || [];
                if (list.length < 2) {
                    list.push(q);
                    categoriesMap.set(q.category, list);
                }
            });

            const combinedQuotes = Array.from(categoriesMap.values()).flat();
            const formattedQuotes = combinedQuotes.map(formatLocalQuote);

            console.log(`🔄 Serving ${formattedQuotes.length} quotes (up to 2 per category) from local file.`);
            return res.json({
                data: formattedQuotes,
                count: formattedQuotes.length,
                limit: limit,
                offset: 0
            });
        } catch (localError) {
            res.status(500).json({ error: error.message || 'Server Error' });
        }
    }
}

// GET /api/quotes/random
export async function getRandomQuote(req: Request, res: Response) {
    const category = req.query.category as string;
    const language = req.query.language as string || 'pt';

    try {
        // Primeiro, contar total de quotes
        let countQuery = supabase
            .from('quotes')
            .select('id', { count: 'exact', head: true })
            .eq('language', language);

        if (category) {
            countQuery = countQuery.eq('category.slug', category);
        }

        const { count, error: countError } = await countQuery;

        if (countError) {
            throw countError; // Força a ida para o catch
        }

        if (count === null || count === 0) {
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
        console.error('❌ Error fetching random quote from Supabase:', error);

        // ---- Fallback para o arquivo JSON local se o Supabase falhar ----
        try {
            let localQuotes: LocalQuote[] = loadQuotesFromFile();

            // Se houver uma categoria solicitada, filtra localmente
            if (category) {
                const filtered = localQuotes.filter(q => q.category === category);
                if (filtered.length > 0) {
                    localQuotes = filtered;
                }
            }

            if (localQuotes.length > 0) {
                const rawQuote = localQuotes[Math.floor(Math.random() * localQuotes.length)];
                const randomQuote = formatLocalQuote(rawQuote);
                console.log('🔄 Serving random quote from local file as fallback.');
                return res.json({ data: randomQuote });
            }
        } catch (localError) {
            console.error('❌ Error fetching random quote from local file fallback:', localError);
        }
        res.status(500).json({ error: 'Failed to fetch quote from primary source or fallback.' });
    }
}

// GET /api/quotes/category/:slug
export async function getByCategory(req: Request, res: Response) {
    const { slug } = req.params;
    const limit = Math.min(parseInt(req.query.limit as string) || 20, 100);
    const offset = Math.max(parseInt(req.query.offset as string) || 0, 0);
    const language = req.query.language as string || 'pt';

    try {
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
        console.error('❌ Error fetching category quotes from Supabase:', error);

        // Fallback para categoria específica
        try {
            const localQuotes = loadQuotesFromFile();

            const filtered = localQuotes.filter(q => q.category === slug);
            const formattedQuotes = filtered.slice(0, limit).map(formatLocalQuote);

            console.log(`🔄 Serving ${formattedQuotes.length} quotes for category ${slug} from local file.`);
            return res.json({
                data: formattedQuotes,
                count: filtered.length,
                limit: limit,
                offset: 0
            });
        } catch (localError) {
            res.status(500).json({ error: error.message });
        }
    }
}