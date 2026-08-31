import axios from 'axios';
import { Platform } from 'react-native';

/**
 * Se estiver usando Android Emulator, use 10.0.2.2
 * Se estiver usando iOS ou Celular Físico, use o IP da sua máquina
 */
const getBaseUrl = () => {
    if (!__DEV__) return 'https://sua-api-producao.com/api';

    if (Platform.OS === 'android') {
        return 'http://10.0.2.2:3000/api';
    }

    return 'http://192.168.0.227:3000/api';
};

const BASE_URL = getBaseUrl();

export const api = axios.create({
    baseURL: BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});
