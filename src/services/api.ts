import axios from 'axios';
import { Platform } from 'react-native';

// Android Emulator usa 10.0.2.2, iOS Simulator usa localhost
const BASE_URL = Platform.OS === 'android'
    ? 'http://10.0.2.2:3000/api'
    : 'http://localhost:3000/api';

export const api = axios.create({
    baseURL: BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});
