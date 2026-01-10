import { useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { logout } from '@/services/auth';
import ToastService from '@/services/toast';

/**
 * Hook para gestionar el cierre de sesión automático por inactividad
 * @param timeoutMinutes - Tiempo de inactividad en minutos antes de cerrar sesión
 */
export function useSessionTimeout(timeoutMinutes: number = 30) {
    const navigate = useNavigate();

    const handleLogout = useCallback(() => {
        // Mostrar toast PRIMERO
        ToastService.warning('Sesión cerrada por inactividad');

        // Esperar un momento para que el toast sea visible
        setTimeout(() => {
            logout();
            navigate('/');
        }, 1500); // 1.5 segundos para ver el mensaje
    }, [navigate]);

    useEffect(() => {
        // Si el timeout es 0 o menor, no activar el auto-logout
        if (timeoutMinutes <= 0) {
            return;
        }

        let timeoutId: NodeJS.Timeout;

        const resetTimer = () => {
            // Limpiar el timeout anterior
            if (timeoutId) {
                clearTimeout(timeoutId);
            }

            // Establecer nuevo timeout
            timeoutId = setTimeout(() => {
                handleLogout();
            }, timeoutMinutes * 60 * 1000); // Convertir minutos a milisegundos
        };

        // Eventos que resetean el timer
        const events = ['mousedown', 'keydown', 'scroll', 'touchstart', 'click'];

        // Agregar listeners
        events.forEach(event => {
            document.addEventListener(event, resetTimer);
        });

        // Iniciar el timer
        resetTimer();

        // Cleanup
        return () => {
            if (timeoutId) {
                clearTimeout(timeoutId);
            }
            events.forEach(event => {
                document.removeEventListener(event, resetTimer);
            });
        };
    }, [timeoutMinutes, handleLogout]);
}
