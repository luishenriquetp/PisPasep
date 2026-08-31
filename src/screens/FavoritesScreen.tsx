import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { getFavorites, toggleFavorite } from '../services/favoriteService';
import { Quote } from '../types';

export default function FavoritesScreen() {
    const [favorites, setFavorites] = useState<Quote[]>([]);

    // Carrega os favoritos toda vez que a tela ganha foco
    useFocusEffect(
        useCallback(() => {
            loadFavorites();
        }, [])
    );

    const loadFavorites = async () => {
        const favs = await getFavorites();
        setFavorites(favs);
    };

    const removeFavorite = async (item: Quote) => {
        await toggleFavorite(item);
        loadFavorites(); // Recarrega a lista após remover
    };

    const renderItem = ({ item }: { item: Quote }) => (
        <LinearGradient
            colors={['#4fc3f7', '#9575cd']}
            style={styles.card}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
        >
            <Text style={styles.quoteText}>"{item.text}"</Text>
            <Text style={styles.author}>- {item.author?.name}</Text>
            <TouchableOpacity style={styles.removeButton} onPress={() => removeFavorite(item)}>
                <Ionicons name="trash-outline" size={20} color="#fff" />
                <Text style={styles.removeText}>Remover dos Favoritos</Text>
            </TouchableOpacity>
        </LinearGradient>
    );

    return (
        <SafeAreaView style={styles.container}>
            <FlatList
                data={favorites}
                keyExtractor={(item) => item.id.toString()}
                renderItem={renderItem}
                contentContainerStyle={styles.listContent}
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <Ionicons name="star-outline" size={50} color="#ccc" />
                        <Text style={styles.emptyText}>Você ainda não tem favoritos.</Text>
                    </View>
                }
            />
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
    },
    listContent: {
        padding: 16,
        flexGrow: 1,
    },
    card: {
        padding: 20,
        marginBottom: 12,
        borderRadius: 12,
        elevation: 4,
    },
    quoteText: {
        fontSize: 16,
        fontStyle: 'italic',
        color: '#fff',
        marginBottom: 8,
    },
    author: {
        fontSize: 14,
        fontWeight: 'bold',
        textAlign: 'right',
        color: '#eee',
        marginBottom: 10,
    },
    removeButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'flex-end',
        marginTop: 5,
    },
    removeText: {
        color: '#fff',
        marginLeft: 5,
        fontSize: 12,
    },
    emptyContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    emptyText: {
        marginTop: 10,
        color: '#999',
        fontSize: 16,
    },
});
