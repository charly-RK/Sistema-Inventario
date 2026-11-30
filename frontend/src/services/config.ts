/**
 * Centralized API Configuration for Frontend Services
 * Resolves the backend API endpoint from environment variables with fallback.
 */

export const getApiBaseUrl = (): string => {
  const envUrl = import.meta.env.VITE_API_URL || "http://localhost:5000";
  return envUrl.endsWith("/api") ? envUrl : `${envUrl}/api`;
};

export const API_BASE_URL = getApiBaseUrl();
