import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, ActivityIndicator, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../services/api';
import { toggleFavorite, getFavorites, checkIsFavorite } from '../services/favoriteService';
import { Quote } from '../types';

export default function CategoryQuotesScreen({ route }: any) {
    const { slug } = route.params;
    const [quotes, setQuotes] = useState<Quote[]>([]);
    const [loading, setLoading] = useState(true);
    const [favorites, setFavorites] = useState<Quote[]>([]);

    useEffect(() => {
        fetchQuotesByCategory();
    }, [slug]);

    const fetchQuotesByCategory = async () => {
        try {
            // Busca citações e favoritos simultaneamente
            const [quotesRes, favsRes] = await Promise.all([
                api.get(`/quotes/category/${slug}`),
                getFavorites()
            ]);
            setQuotes(quotesRes.data.data);
            setFavorites(favsRes);
        } catch (error) {
            console.error('Erro ao buscar citações da categoria:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleFavorite = async (item: Quote) => {
        await toggleFavorite(item);
        // Atualiza a lista local de favoritos para refletir a mudança no ícone
        setFavorites(await getFavorites());
    };

    const renderItem = ({ item }: { item: Quote }) => {
        const isFav = checkIsFavorite(favorites, item.id);
        return (
            <View style={styles.card}>
                <Text style={styles.quoteText}>"{item.text}"</Text>
                <Text style={styles.author}>- {item.author?.name}</Text>
                <TouchableOpacity style={styles.favIcon} onPress={() => handleFavorite(item)}>
                    <Ionicons name={isFav ? "star" : "star-outline"} size={24} color={isFav ? "#f4b742" : "#999"} />
                </TouchableOpacity>
            </View>
        );
    };

    if (loading) {
        return (
            <View style={styles.center}>
                <ActivityIndicator size="large" color="#f4511e" />
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <FlatList
                data={quotes}
                keyExtractor={(item) => item.id.toString()}
                renderItem={renderItem}
                contentContainerStyle={styles.listContent}
                ListEmptyComponent={<Text style={styles.emptyText}>Nenhuma citação encontrada nesta categoria.</Text>}
                extraData={favorites}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f5f5f5',
    },
    center: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    listContent: {
        padding: 16,
    },
    card: {
        backgroundColor: 'white',
        padding: 20,
        marginBottom: 12,
        borderRadius: 8,
        elevation: 2,
    },
    quoteText: {
        fontSize: 16,
        fontStyle: 'italic',
        color: '#333',
        marginBottom: 8,
    },
    author: {
        fontSize: 14,
        fontWeight: 'bold',
        textAlign: 'right',
        color: '#666',
        marginBottom: 8,
    },
    favIcon: {
        alignSelf: 'flex-end',
    },
    emptyText: {
        textAlign: 'center',
        marginTop: 20,
        color: '#666',
    },
});