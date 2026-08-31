import { Request, Response } from 'express';
import { supabase } from '../services/supabaseClient';
import { loadQuotesFromFile, LocalQuote } from '../services/zenquotesService';
import { CATEGORY_NAME_MAP, DEFAULT_CATEGORY_ICON } from '../utils/constants';

export async function getCategoriesList(req: Request, res: Response) {
    try {
        const { data, error } = await supabase
            .from('categories')
            .select('*')
            .order('name');

        if (error) throw error;
        res.json({ data });
    } catch (error: any) {
        console.error('❌ Error fetching categories from Supabase:', error);

        // Fallback to local categories
        try {
            const localQuotes = loadQuotesFromFile();
            const uniqueCategories = new Set<string>();
            localQuotes.forEach(q => uniqueCategories.add(q.category));

            const formattedCategories = Array.from(uniqueCategories).map(slug => ({
                id: Math.floor(Math.random() * -10000), // Unique negative ID for local categories
                name: CATEGORY_NAME_MAP[slug] || slug,
                slug: slug,
                icon: DEFAULT_CATEGORY_ICON // Default icon for local categories
            }));

            console.log(`🔄 Serving ${formattedCategories.length} categories from local file as fallback.`);
            return res.json({ data: formattedCategories });
        } catch (localError: any) {
            console.error('❌ Error fetching categories from local file fallback:', localError);
            res.status(500).json({ error: localError.message || 'Server Error' });
        }
    }
}