import ButtonNavProfile from "@/src/components/Buttons/ButtonNavProfile";
import { AxiosInstance } from "@/src/configs/axios_config";
import { useAuth } from "@/src/context/auth_context";
import { useEffect, useState } from "react";
import { Alert, StyleSheet, View } from "react-native";

export default function TabTwoScreen() {
  const auth = useAuth();
  const [IDUser, setIDUser] = useState<string | null>(null);

  const fetchUserData = async () => {
    try {
      const response = await AxiosInstance.get("api/users/me");
      setIDUser(response.data.ID);
    } catch (error) {
      console.error(
        "Erreur lors de la récupération des données utilisateur :",
        error,
      );
    }
  };

  const handleDeleteAccount = async () => {
    if (!IDUser) return;

    Alert.alert(
      "Confirmation de suppression",
      "Êtes-vous sûr de vouloir supprimer vôtre compte ? Cette action est irréversible.",
      [
        {
          text: "Annuler",
          style: "cancel",
        },
        {
          text: "Supprimer",
          onPress: async () => {
            try {
              await AxiosInstance.delete(`api/users/${IDUser}`);
              auth.logout();
              Alert.alert("Succès", "Le compte à été supprimées avec succès");
            } catch (error) {
              console.error("Erreur lors de la suppression du compte:", error);
              Alert.alert("Erreur", "Impossible de supprimer ce compte");
            }
          },
          style: "destructive",
        },
      ],
    );
  };

  useEffect(() => {
    if (auth.isAuthenticated) {
      fetchUserData();
    }
  }, [IDUser]);

  return (
    <View style={styles.container}>
      <View>
        {auth.isAuthenticated ? (
          <>
            <ButtonNavProfile
              icon="user-alt"
              text="Mes informations de compte"
              to="/AccountInfo"
            />
            <ButtonNavProfile
              icon="toilet"
              text="Mes toilettes"
              to="/MyToilets"
            />
            <ButtonNavProfile
              icon="comment-dots"
              text="Mes commentaires"
              to="/MyComments"
            />
            <ButtonNavProfile
              icon="user-times"
              text="Supprimer mon compte"
              action={handleDeleteAccount}
            />
            <ButtonNavProfile
              icon="sign-out-alt"
              text="Se déconnecter"
              action={auth.logout}
            />
          </>
        ) : (
          <>
            <ButtonNavProfile icon={"user"} text={"S'inscrire"} to="/SignUp" />
            <ButtonNavProfile
              icon={"user"}
              text={"Se connecter"}
              to="/SignIn"
            />
          </>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "stretch",
    justifyContent: "flex-start",
    backgroundColor: "#fff",
  },
  text: {
    fontSize: 20,
    fontWeight: "bold",
  },
});
