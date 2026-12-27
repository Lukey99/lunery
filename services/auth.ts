import apiClient from "./apiClient";
import * as SecureStore from "expo-secure-store";

// Fonction pour connecter un utilisateur
export async function login(email: string, password: string) {
  try {
    const response = await apiClient.post("/login", { email, password });
    await SecureStore.setItemAsync("token", response.data.token);
    await SecureStore.setItemAsync("email", email);
    await SecureStore.setItemAsync("password", password);
    return response.data;
  } catch (error: any) {
    console.error("Erreur lors de la connexion :", error);
    throw new Error(error.response?.data?.message || "Une erreur est survenue");
  }
}

// Fonction pour enregistrer un nouvel utilisateur
export async function register(userData: {
  name: string;
  email: string;
  password: string;
}): Promise<{ message: string }> {
  try {
    const response = await apiClient.post("/register", userData);
    return response.data;
  } catch (error: any) {
    console.error("Erreur lors de l'inscription :", error.message);
    throw new Error(error.response?.data?.message || "Une erreur est survenue");
  }
}

// Fonction pour récupérer les informations de l'utilisateur connecté
export async function getUserProfile(
  token: string
): Promise<{ id: string; name: string; email: string }> {
  try {
    const response = await apiClient.get("/user/profile", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return response.data;
  } catch (error: any) {
    console.error(
      "Erreur lors de la récupération du profil utilisateur :",
      error.message
    );
    throw new Error(error.response?.data?.message || "Une erreur est survenue");
  }
}

// Fonction pour déconnecter l'utilisateur
export async function logout(): Promise<void> {
  await SecureStore.deleteItemAsync("token");
  await SecureStore.deleteItemAsync("email");
  await SecureStore.deleteItemAsync("password");
  console.log("Utilisateur déconnecté avec succès !");
}
