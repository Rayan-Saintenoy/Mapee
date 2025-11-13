import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as SecureStore from "expo-secure-store";

export const AxiosInstance = axios.create({
  baseURL: process.env.EXPO_PUBLIC_BACKEND_URL,
  timeout: 10000,
});

// if access token is available in AsyncStorage, add it to the headers
AxiosInstance.interceptors.request.use(
  async (config) => {
    const accessToken = await AsyncStorage.getItem("access_token");
    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  },
);

// Intercepteur de réponse pour gérer le rafraîchissement du token
AxiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (
      error.response?.data?.action === "REFRESH_ACCESS_TOKEN" &&
      !originalRequest._retry
    ) {
      originalRequest._retry = true;

      try {
        const refreshToken = await SecureStore.getItemAsync("refresh_token");

        if (!refreshToken) {
          return Promise.reject(error);
        }

        const refreshResponse = await AxiosInstance.post("api/auth/refresh", {
          refresh_token: refreshToken,
        });

        const { accessToken: newAccessToken, refreshToken: newRefreshToken } =
          refreshResponse.data;

        // Sauvegarder les nouveaux tokens
        await AsyncStorage.setItem("access_token", newAccessToken);
        if (newRefreshToken) {
          await SecureStore.setItemAsync("refresh_token", newRefreshToken);
        }

        // Réessayer la requête originale avec le nouveau token
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        return AxiosInstance(originalRequest);
      } catch (refreshError) {
        // Échec du rafraîchissement, rediriger vers la connexion
        await AsyncStorage.removeItem("access_token");
        await SecureStore.deleteItemAsync("refresh_token");
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  },
);
