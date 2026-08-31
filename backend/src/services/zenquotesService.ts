import fs from 'fs';
import path from 'path';

export interface LocalQuote {
    text: string;
    author: string;
    category: string;
}

export function loadQuotesFromFile(): LocalQuote[] {
    try {
        console.log('📦 Loading local quotes from JSON file...');
        // Caminho relativo para o arquivo JSON
        // Usando process.cwd() para garantir que o caminho seja relativo à raiz do projeto (pasta backend)
        const filePath = path.join(process.cwd(), 'src', 'data', 'quotes-pt-large.json');
        console.log(`Resolved local quotes file path: ${filePath}`); // Adicionado para depuração
        const fileContent = fs.readFileSync(filePath, 'utf-8');
        const data = JSON.parse(fileContent);

        if (!data.quotes || !Array.isArray(data.quotes)) {
            throw new Error("JSON file must have a 'quotes' array.");
        }
        console.log(`✅ Loaded ${data.quotes.length} quotes from local file.`);
        return data.quotes;
    } catch (error) {
        console.error('❌ Error loading local quotes file:', error);
        throw error;
    }
}