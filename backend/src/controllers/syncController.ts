import { Request, Response } from 'express';
import { supabase } from '../services/supabaseClient';
import { loadQuotesFromFile } from '../services/zenquotesService';

export async function syncZenquotes(req: Request, res: Response) {
    try {
        console.log('🚀 Starting sync from local JSON file...');

        // Carrega as citações do arquivo JSON local
        const localQuotes = loadQuotesFromFile();

        // Garantir que categorias existem
        const categories = [
            { name: 'Estoicismo', slug: 'estoicismo', icon: '🏛️' },
            { name: 'Filosofia Clássica', slug: 'filosofia-classica', icon: '📚' },
            { name: 'Filosofia Oriental', slug: 'filosofia-oriental', icon: '☯️' },
            { name: 'Provérbios', slug: 'proverbios', icon: '✨' },
            { name: 'Iluminismo', slug: 'iluminismo', icon: '💡' },
            { name: 'Existencialismo', slug: 'existencialismo', icon: '🌙' },
            { name: 'Filosofia Geral', slug: 'filosofia-geral', icon: '🤔' },
        ];

        console.log('📝 Upserting categories...');
        for (const cat of categories) {
            await supabase
                .from('categories')
                .upsert(
                    { name: cat.name, slug: cat.slug, icon: cat.icon },
                    { onConflict: 'slug' }
                );
        }
        console.log(`✅ ${categories.length} categories ready`);

        // Processar quotes
        let inserted = 0;
        let updated = 0;
        let skipped = 0;

        for (const q of localQuotes) {
            try {
                const authorName = q.author.trim();
                const quoteText = q.text.trim();
                const categorySlug = q.category.trim();

                // Skip se vazio
                if (!authorName || !quoteText) {
                    skipped++;
                    continue;
                }

                // 1. Inserir ou obter autor
                const { data: author, error: authorError } = await supabase
                    .from('authors')
                    .upsert(
                        { name: authorName },
                        { onConflict: 'name' }
                    )
                    .select()
                    .single();

                if (authorError) {
                    console.error(`⚠️ Error upserting author ${authorName}:`, authorError);
                    skipped++;
                    continue;
                }

                // 2. Obter categoria (agora vem direto do JSON, sem mapeamento)
                const { data: category } = await supabase
                    .from('categories')
                    .select('id')
                    .eq('slug', categorySlug)
                    .single();

                // 3. Inserir quote
                const { error: quoteError } = await supabase
                    .from('quotes')
                    .upsert(
                        {
                            text: quoteText,
                            author_id: author.id,
                            category_id: category?.id || null,
                            language: 'pt',
                        },
                        { onConflict: 'text,author_id' }
                    );

                if (quoteError) {
                    if (quoteError.code === '23505') {
                        // Duplicate key - já existe
                        updated++;
                    } else {
                        console.error(`⚠️ Error upserting quote:`, quoteError);
                        skipped++;
                    }
                } else {
                    inserted++;
                }
            } catch (error) {
                console.error(`❌ Error processing quote:`, error);
                skipped++;
            }

            // Log a cada 10 quotes
            const totalProcessed = inserted + updated + skipped;
            if (totalProcessed > 0 && totalProcessed % 10 === 0) {
                console.log(`📊 Progress: ${totalProcessed}/${localQuotes.length}`);
            }
        }

        console.log(`
╔════════════════════════════════╗
║      LOCAL SYNC COMPLETE      ║
╠════════════════════════════════╣
║ Inserted: ${inserted.toString().padStart(15)} ║
║ Updated:  ${updated.toString().padStart(15)} ║
║ Skipped:  ${skipped.toString().padStart(15)} ║
║ Total:    ${(inserted + updated + skipped).toString().padStart(15)} ║
╚════════════════════════════════╝
    `);

        res.json({
            success: true,
            inserted,
            updated,
            skipped,
            total: inserted + updated + skipped,
        });
    } catch (error: any) {
        console.error('❌ Sync error:', error);
        res.status(500).json({ error: error.message });
    }
}