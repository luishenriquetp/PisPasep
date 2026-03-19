import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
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
        <View style={styles.card}>
            <Text style={styles.quoteText}>"{item.text}"</Text>
            <Text style={styles.author}>- {item.author?.name}</Text>
            <TouchableOpacity style={styles.removeButton} onPress={() => removeFavorite(item)}>
                <Ionicons name="trash-outline" size={20} color="#e74c3c" />
                <Text style={styles.removeText}>Remover</Text>
            </TouchableOpacity>
        </View>
    );

    return (
        <View style={styles.container}>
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
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f5f5f5',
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
        marginBottom: 10,
    },
    removeButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'flex-end',
        marginTop: 5,
    },
    removeText: {
        color: '#e74c3c',
        marginLeft: 5,
        fontSize: 12,
    },
    emptyContainer: {
        alignItems: 'center',
        marginTop: 50,
    },
    emptyText: {
        marginTop: 10,
        color: '#999',
        fontSize: 16,
    },
});
