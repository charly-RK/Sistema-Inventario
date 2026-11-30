import { useEffect } from 'react';
import { obtenerEstadisticas } from '@/services/dashboard';
import ToastService from '@/services/toast';

/**
 * Hook personalizado para verificar stock bajo y mostrar notificaciones
 * Verifica cada 5 minutos si hay productos con stock por debajo del umbral configurado
 */
export function useStockNotifications() {
    useEffect(() => {
        const checkStockLevels = async () => {
            try {
                // Obtener configuración de notificaciones
                const notificationsEnabled = localStorage.getItem('notifications') !== 'false';
                const stockAlertThreshold = parseInt(localStorage.getItem('stockAlertThreshold') || '10');

                if (!notificationsEnabled) {
                    return; // No mostrar notificaciones si están desactivadas
                }

                // Obtener estadísticas del dashboard
                const stats = await obtenerEstadisticas();

                if (stats.alertasStock && stats.alertasStock.length > 0) {
                    // Filtrar productos que están por debajo del umbral configurado
                    const productosConStockBajo = stats.alertasStock.filter(
                        producto => producto.cantidad_disponible <= stockAlertThreshold
                    );

                    if (productosConStockBajo.length > 0) {
                        // Verificar si ya se mostró esta notificación recientemente
                        const lastNotification = localStorage.getItem('lastStockNotification');
                        const now = Date.now();
                        const oneHour = 60 * 60 * 1000; // 1 hora en milisegundos

                        if (!lastNotification || (now - parseInt(lastNotification)) > oneHour) {
                            // Mostrar notificación
                            ToastService.warning(
                                `⚠️ ${productosConStockBajo.length} producto(s) con stock bajo (≤${stockAlertThreshold} unidades)`
                            );

                            // Guardar timestamp de la última notificación
                            localStorage.setItem('lastStockNotification', now.toString());
                        }
                    }
                }
            } catch (error) {
                console.error('Error al verificar niveles de stock:', error);
            }
        };

        // Verificar inmediatamente al cargar
        checkStockLevels();

        // Verificar cada 5 minutos
        const interval = setInterval(checkStockLevels, 5 * 60 * 1000);

        return () => clearInterval(interval);
    }, []);
}
