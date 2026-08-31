import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';

// Telas
import HomeScreen from '../screens/HomeScreen';
import CategoriesScreen from '../screens/CategoriesScreen';
import FavoritesScreen from '../screens/FavoritesScreen';
import CategoryQuotesScreen from '../screens/CategoryQuotesScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function CategoriesStack() {
    return (
        <Stack.Navigator
            screenOptions={{ headerShown: false }}
        >
            <Stack.Screen
                name="CategoriesList"
                component={CategoriesScreen}
                options={{ title: 'Categorias' }}
            />
            <Stack.Screen
                name="CategoryQuotes"
                component={CategoryQuotesScreen}
                options={({ route }: any) => ({ title: route.params.name })}
            />
        </Stack.Navigator>
    );
}

export default function AppNavigator() {
    return (
        <Tab.Navigator
            screenOptions={({ route }) => ({
                headerShown: false, // Força a remoção em todas as abas
                tabBarActiveTintColor: '#4fc3f7',
                tabBarIcon: ({ focused, color, size }) => {
                    let iconName: any;

                    if (route.name === 'Home') {
                        iconName = focused ? 'home' : 'home-outline';
                    } else if (route.name === 'Categories') {
                        // 'list' ou 'grid' são ótimas opções para categorias
                        iconName = focused ? 'list' : 'list-outline';
                    } else if (route.name === 'Favorites') {
                        iconName = focused ? 'star' : 'star-outline';
                    }

                    return (
                        <Ionicons
                            name={iconName}
                            size={size}
                            color={color}
                        />
                    );
                },
            })}
        >
            <Tab.Screen
                name="Home"
                component={HomeScreen}
                options={{ title: 'Citação do Dia' }}
            />
            <Tab.Screen
                name="Categories"
                component={CategoriesStack}
                options={{ title: 'Categorias' }} // headerShown: false já está definido no Tab.Navigator
            />
            <Tab.Screen
                name="Favorites"
                component={FavoritesScreen}
                options={{ title: 'Favoritos' }}
            />
        </Tab.Navigator>
    );
}
