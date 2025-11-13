import {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useState,
} from "react";
import { useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as SecureStore from "expo-secure-store";

interface AuthContextType {
  isAuthenticated: boolean;
  login: (accessToken: string, refreshToken: string) => void;
  logout: () => void;
}

// context contain auth fonction to call it and the state of the user
const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const router = useRouter();

  // verifie si le token d'accès et le token de rafraîchissement sont présents dans AsyncStorage et SecureStore
  // si oui, l'utilisateur est authentifié, sinon il ne l'est pas
  // cette fonction est appelée a chaque fois que l'application est lancée car le contexte n'est pas persisté
  useEffect(() => {
    const loadTokens = async () => {
      const accessToken = await AsyncStorage.getItem("access_token");
      const refreshToken = await SecureStore.getItemAsync("refresh_token");
      if (accessToken && refreshToken) {
        setIsAuthenticated(true);
      } else {
        setIsAuthenticated(false);
      }
    };
    loadTokens();
  }, []);

  const login = async (accessToken: string, refreshToken: string) => {
    await AsyncStorage.setItem("access_token", accessToken);
    await SecureStore.setItemAsync("refresh_token", refreshToken);
    setIsAuthenticated(true);
    router.replace("/(tabs)");
  };

  const logout = async () => {
    await AsyncStorage.removeItem("access_token");
    await SecureStore.deleteItemAsync("refresh_token");
    setIsAuthenticated(false);
    router.replace("/(tabs)");
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
