import React, { useEffect, useState, useRef } from 'react';
import { View, Text, StyleSheet, Animated, Easing, TouchableOpacity, ImageBackground } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../services/api';
import { toggleFavorite, getFavorites, checkIsFavorite } from '../services/favoriteService';
import { Quote } from '../types';

export default function HomeScreen() {
    const [quote, setQuote] = useState<Quote | null>(null);
    const [loading, setLoading] = useState(true);
    const [isFavorite, setIsFavorite] = useState(false);
    const [imageKey, setImageKey] = useState(Date.now());
    const [error, setError] = useState(false);
    const spinValue = useRef(new Animated.Value(0)).current;

    const fetchRandomQuote = async () => {
        try {
            setLoading(true);
            setError(false);
            const validKeys = [1, 2, 3, 5, 6, 7, 9];
            const randomKey = validKeys[Math.floor(Math.random() * validKeys.length)];
            setImageKey(randomKey); // Força a atualização da imagem excluindo 4 e 8
            const response = await api.get('/quotes/random');
            const newQuote = response.data.data;

            if (newQuote) {
                setQuote(newQuote);
                // Verifica se já é favorito apenas se a citação existir
                const favorites = await getFavorites();
                setIsFavorite(checkIsFavorite(favorites, newQuote.id));
            } else {
                setQuote(null);
            }
        } catch (err) {
            console.error('Erro ao buscar citação:', err);
            setError(true);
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

    useEffect(() => {
        if (loading) {
            Animated.loop(
                Animated.timing(spinValue, {
                    toValue: 1,
                    duration: 1000,
                    easing: Easing.linear,
                    useNativeDriver: true,
                })
            ).start();
        } else {
            spinValue.setValue(0);
        }
    }, [loading]);

    const spin = spinValue.interpolate({
        inputRange: [0, 1],
        outputRange: ['0deg', '360deg'],
    });

    if (loading) {
        return (
            <SafeAreaView style={styles.center}>
                <Animated.View style={{ transform: [{ rotate: spin }] }}>
                    <Ionicons name="refresh" size={50} color="#4fc3f7" />
                </Animated.View>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            {quote && (
                <View style={styles.card}>
                    <ImageBackground
                        source={{ uri: `https://loremflickr.com/1080/1920/nature,landscape,forest?lock=${imageKey}` }}
                        style={styles.background}
                        imageStyle={{ width: '100%', height: '100%' }}
                        resizeMode="cover" // Garante que a imagem sempre cubra o fundo
                    >
                        <View style={styles.overlay}>
                            <TouchableOpacity style={styles.favoriteButton} onPress={handleFavorite}>
                                <Ionicons
                                    name={isFavorite ? "star" : "star-outline"}
                                    size={32}
                                    color={isFavorite ? "#f4b742" : "#fff"}
                                />
                            </TouchableOpacity>

                            <View style={styles.quoteContainer}>
                                <Text style={styles.quoteText}>"{quote.text}"</Text>
                                <Text style={styles.author}>- {quote.author?.name}</Text>
                                <Text style={styles.category}>{quote.category?.name}</Text>
                            </View>

                            <TouchableOpacity style={styles.button} onPress={fetchRandomQuote}>
                                <Text style={styles.buttonText}>Nova Citação</Text>
                            </TouchableOpacity>
                        </View>
                    </ImageBackground>
                </View>
            )}
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        paddingHorizontal: 15,
        paddingVertical: 15, // Garante simetria em relação à barra de status e barra de abas
        backgroundColor: '#fff',
    },
    center: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#fff',
    },
    card: {
        flex: 1,
        width: '100%',
        borderRadius: 20,
        marginBottom: 0, // Removido para igualar as bordas laterais
        backgroundColor: '#9575cd', // Base do card agora é roxa
        overflow: 'hidden',
        elevation: 5,
    },
    background: {
        flex: 1,
        backgroundColor: '#9575cd', // Fundo roxo para caso a imagem não preencha ou falhe
    },
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.4)', // Camada de saturação para preto suave
        justifyContent: 'space-between',
        padding: 25,
    },
    quoteContainer: {
        flex: 1,
        justifyContent: 'center',
    },
    quoteText: {
        fontSize: 24,
        fontStyle: 'italic',
        color: '#fff',
        marginBottom: 15,
        textAlign: 'center',
        lineHeight: 34,
        fontWeight: '300',
    },
    author: {
        fontSize: 18,
        fontWeight: 'bold',
        textAlign: 'right',
        color: '#fff',
    },
    category: {
        fontSize: 14,
        color: '#ddd',
        textAlign: 'right',
        marginTop: 5,
    },
    favoriteButton: {
        alignSelf: 'flex-end',
        padding: 5,
    },
    button: {
        backgroundColor: 'transparent',
        borderWidth: 1,
        borderColor: '#fff',
        alignSelf: 'center',
        paddingVertical: 12,
        paddingHorizontal: 24,
        borderRadius: 25,
        marginBottom: 10,
    },
    buttonText: {
        color: 'white',
        fontSize: 16,
        fontWeight: 'bold',
    },
    infoText: {
        color: '#666',
        marginBottom: 20,
        textAlign: 'center',
    },
    errorText: {
        color: '#e74c3c',
        marginBottom: 20,
        textAlign: 'center',
    },
});
