import CryptoJS from 'crypto-js';

// Clave de cifrado - En producción debe venir de variable de entorno
// Esta clave se genera única por instalación para mayor seguridad
const getEncryptionKey = (): string => {
    // Intentar obtener de variable de entorno primero
    const envKey = import.meta.env.VITE_STORAGE_SECRET;
    if (envKey) return envKey;

    // Si no existe, generar una clave única y persistirla
    let key = sessionStorage.getItem('__app_key__');
    if (!key) {
        // Generar clave aleatoria de 32 caracteres
        key = CryptoJS.lib.WordArray.random(32).toString();
        sessionStorage.setItem('__app_key__', key);
    }
    return key;
};

const SECRET_KEY = getEncryptionKey();

/**
 * Utilidad para almacenamiento seguro con cifrado AES-256
 * Todos los datos se cifran antes de guardar en localStorage
 */
export const secureStorage = {
    /**
     * Guarda un valor cifrado en localStorage
     * @param key - Clave del item
     * @param value - Valor a guardar (será convertido a JSON y cifrado)
     */
    setItem: (key: string, value: any): void => {
        try {
            const jsonValue = JSON.stringify(value);
            const encrypted = CryptoJS.AES.encrypt(jsonValue, SECRET_KEY).toString();
            localStorage.setItem(key, encrypted);
        } catch (error) {
            console.error('Error al cifrar y guardar dato:', error);
        }
    },

    /**
     * Obtiene y descifra un valor de localStorage
     * @param key - Clave del item
     * @returns Valor descifrado o null si no existe o hay error
     */
    getItem: (key: string): any => {
        try {
            const encrypted = localStorage.getItem(key);
            if (!encrypted) return null;

            // Intentar descifrar
            const decrypted = CryptoJS.AES.decrypt(encrypted, SECRET_KEY).toString(CryptoJS.enc.Utf8);
            if (!decrypted) return null;

            return JSON.parse(decrypted);
        } catch (error) {
            // Si falla el descifrado, puede ser que el dato esté en texto plano (migración)
            // Intentar leer como texto plano
            try {
                const plainValue = localStorage.getItem(key);
                if (plainValue && !plainValue.startsWith('U2F')) {
                    // Es texto plano, migrarlo
                    const parsed = JSON.parse(plainValue);
                    secureStorage.setItem(key, parsed);
                    return parsed;
                }
            } catch {
                // Ignorar errores de migración
            }
            return null;
        }
    },

    /**
     * Elimina un item de localStorage
     * @param key - Clave del item a eliminar
     */
    removeItem: (key: string): void => {
        localStorage.removeItem(key);
    },

    /**
     * Limpia todo el localStorage
     */
    clear: (): void => {
        localStorage.clear();
        sessionStorage.clear();
    },

    /**
     * Verifica si existe una clave en localStorage
     * @param key - Clave a verificar
     */
    hasItem: (key: string): boolean => {
        return localStorage.getItem(key) !== null;
    }
};

/**
 * Almacenamiento seguro para sessionStorage
 */
export const secureSessionStorage = {
    setItem: (key: string, value: any): void => {
        try {
            const jsonValue = JSON.stringify(value);
            const encrypted = CryptoJS.AES.encrypt(jsonValue, SECRET_KEY).toString();
            sessionStorage.setItem(key, encrypted);
        } catch (error) {
            console.error('Error al cifrar y guardar dato en sessionStorage:', error);
        }
    },

    getItem: (key: string): any => {
        try {
            const encrypted = sessionStorage.getItem(key);
            if (!encrypted) return null;

            const decrypted = CryptoJS.AES.decrypt(encrypted, SECRET_KEY).toString(CryptoJS.enc.Utf8);
            if (!decrypted) return null;

            return JSON.parse(decrypted);
        } catch (error) {
            return null;
        }
    },

    removeItem: (key: string): void => {
        sessionStorage.removeItem(key);
    },

    clear: (): void => {
        sessionStorage.clear();
    }
};
