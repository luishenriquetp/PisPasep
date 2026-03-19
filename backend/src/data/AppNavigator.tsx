import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

// Telas
import HomeScreen from './HomeScreen';
import CategoriesScreen from './CategoriesScreen';
import FavoritesScreen from './FavoritesScreen';

const Tab = createBottomTabNavigator();

export default function AppNavigator() {
    return (
        <Tab.Navigator
            screenOptions={{
                headerStyle: { backgroundColor: '#f4511e' },
                headerTintColor: '#fff',
                headerTitleStyle: { fontWeight: 'bold' },
                tabBarActiveTintColor: '#f4511e',
            }}
        >
            <Tab.Screen
                name="Home"
                component={HomeScreen}
                options={{ title: 'Citação do Dia' }}
            />
            <Tab.Screen
                name="Categories"
                component={CategoriesScreen}
                options={{ title: 'Categorias' }}
            />
            <Tab.Screen
                name="Favorites"
                component={FavoritesScreen}
                options={{ title: 'Favoritos' }}
            />
        </Tab.Navigator>
    );
}