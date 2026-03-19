import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

// Telas
import HomeScreen from '../screens/HomeScreen';
import CategoriesScreen from '../screens/CategoriesScreen';
import FavoritesScreen from '../screens/FavoritesScreen';
import CategoryQuotesScreen from '../screens/CategoryQuotesScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function CategoriesStack() {
    return (
        <Stack.Navigator>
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
                component={CategoriesStack}
                options={{ title: 'Categorias', headerShown: false }}
            />
            <Tab.Screen
                name="Favorites"
                component={FavoritesScreen}
                options={{ title: 'Favoritos' }}
            />
        </Tab.Navigator>
    );
}
