import AsyncStorage from '@react-native-async-storage/async-storage';
import { Quote } from '../types';

const FAVORITES_KEY = '@citatio_favorites';

export const getFavorites = async (): Promise<Quote[]> => {
    try {
        const jsonValue = await AsyncStorage.getItem(FAVORITES_KEY);
        return jsonValue != null ? JSON.parse(jsonValue) : [];
    } catch (e) {
        console.error('Erro ao ler favoritos', e);
        return [];
    }
};

export const toggleFavorite = async (quote: Quote): Promise<boolean> => {
    try {
        const favorites = await getFavorites();
        const existingIndex = favorites.findIndex((item) => item.id === quote.id);
        let isFavorite = false;

        if (existingIndex >= 0) {
            // Remover
            favorites.splice(existingIndex, 1);
            isFavorite = false;
        } else {
            // Adicionar
            favorites.push(quote);
            isFavorite = true;
        }

        await AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
        return isFavorite;
    } catch (e) {
        console.error('Erro ao salvar favorito', e);
        return false;
    }
};

// Helper para verificar status rapidamente
export const checkIsFavorite = (favorites: Quote[], quoteId: number) => {
    return favorites.some((item) => item.id === quoteId);
};