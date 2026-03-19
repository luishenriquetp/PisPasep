import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../services/api';
import { toggleFavorite, getFavorites, checkIsFavorite } from '../services/favoriteService';
import { Quote } from '../types';

export default function HomeScreen() {
    const [quote, setQuote] = useState<Quote | null>(null);
    const [loading, setLoading] = useState(true);
    const [isFavorite, setIsFavorite] = useState(false);

    const fetchRandomQuote = async () => {
        try {
            setLoading(true);
            const response = await api.get('/quotes/random');
            const newQuote = response.data.data;
            setQuote(newQuote);

            // Verifica se já é favorito
            const favorites = await getFavorites();
            setIsFavorite(checkIsFavorite(favorites, newQuote.id));
        } catch (error) {
            console.error('Erro ao buscar citação:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleFavorite = async () => {
        if (!quote) return;
        const status = await toggleFavorite(quote);
        setIsFavorite(status);
    };

    useEffect(() => {
        fetchRandomQuote();
    }, []);

    if (loading) {
        return (
            <View style={styles.container}>
                <ActivityIndicator size="large" color="#f4511e" />
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Tela Home</Text>

            {quote && (
                <View style={styles.card}>
                    <Text style={styles.quoteText}>"{quote.text}"</Text>
                    <Text style={styles.author}>- {quote.author?.name}</Text>
                    <Text style={styles.category}>{quote.category?.name}</Text>

                    <TouchableOpacity style={styles.favoriteButton} onPress={handleFavorite}>
                        <Ionicons
                            name={isFavorite ? "star" : "star-outline"}
                            size={28}
                            color={isFavorite ? "#f4b742" : "#999"}
                        />
                    </TouchableOpacity>
                </View>
            )}

            <TouchableOpacity style={styles.button} onPress={fetchRandomQuote}>
                <Text style={styles.buttonText}>Nova Citação</Text>
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
        backgroundColor: '#f5f5f5',
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 20,
        color: '#333',
    },
    card: {
        backgroundColor: 'white',
        padding: 20,
        borderRadius: 10,
        width: '100%',
        elevation: 3,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        marginBottom: 20,
    },
    quoteText: {
        fontSize: 18,
        fontStyle: 'italic',
        color: '#444',
        marginBottom: 10,
        textAlign: 'center',
    },
    author: {
        fontSize: 16,
        fontWeight: 'bold',
        textAlign: 'right',
        color: '#666',
    },
    category: {
        fontSize: 12,
        color: '#999',
        textAlign: 'right',
        marginTop: 5,
    },
    favoriteButton: {
        alignSelf: 'flex-end',
        marginTop: 10,
        padding: 5,
    },
    button: {
        backgroundColor: '#f4511e',
        paddingVertical: 12,
        paddingHorizontal: 24,
        borderRadius: 25,
    },
    buttonText: {
        color: 'white',
        fontSize: 16,
        fontWeight: 'bold',
    },
});
