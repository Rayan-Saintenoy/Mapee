import ButtonFunctionComponent from "@/src/components/Buttons/ButtonFunctionComponent";
import InputComponent from "@/src/components/InputComponent";
import { AxiosInstance } from "@/src/configs/axios_config";
import FontAwesome5 from "@expo/vector-icons/FontAwesome5";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

export default function AccountInfo(): React.JSX.Element {
  const [IDUser, setIDUser] = useState("");
  const [editMode, setEditMode] = useState(false);
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [errorEmail, setErrorEmail] = useState<string | null>(null);
  const [password, setPassword] = useState("");
  const [lastPassword, setLastPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

  useEffect(() => {
    fetchUserData();
  }, []);

  const fetchUserData = async () => {
    try {
      const response = await AxiosInstance.get("api/users/me");
      setIDUser(response.data.ID);
      setUsername(response.data.username);
      setEmail(response.data.mail);
      setLastPassword(response.data.password);
      setPassword(response.data.password);
    } catch (error) {
      console.error(
        "Erreur lors de la récupération des données utilisateur :",
        error
      );
    }
  };

  const updateUserData = async () => {
    if (!handleValidateEmail(email)) {
      return;
    }
    let payload: any = {
      username: username,
      mail: email,
    };

    if (newPassword || confirmPassword) {
      if (!lastPassword) {
        console.error(
          "Ancien mot de passe requis pour changer le mot de passe."
        );
        return;
      }

      try {
        const response = await AxiosInstance.post("api/users/verified", {
          IDUser,
          password: lastPassword,
        });

        if (!response.data.valid) {
          console.error("Ancien mot de passe ne correspond pas.");
          return;
        }
      } catch (error) {
        console.error(
          "Erreur lors de la vérification de l'ancien mot de passe :",
          error
        );
        return;
      }

      if (newPassword.length < 8) {
        console.error(
          "Le nouveau mot de passe doit contenir au moins 8 caractères."
        );
        return;
      }

      if (newPassword !== confirmPassword) {
        console.error("Les mots de passe ne correspondent pas.");
        return;
      }

      payload.password = newPassword;
    }

    try {
      await AxiosInstance.put(`api/users/${IDUser}`, payload);
      fetchUserData();
    } catch (error) {
      console.error("Erreur lors de l'update des données utilisateur :", error);
    }
  };

  const handleEdit = () => {
    setEditMode(true);
    setLastPassword("");
    setNewPassword("");
    setConfirmPassword("");
  };

  const handleConfirm = () => {
    if (email.trim() === "") {
      setErrorEmail("Must enter email");
      return;
    }
    if (!handleValidateEmail(email)) {
      return;
    }

    updateUserData();
    setEditMode(false);
  };

  const handleCancel = () => {
    setEditMode(false);
    setLastPassword("");
    setNewPassword("");
    setConfirmPassword("");
  };

  const handleValidateEmail = (email: string) => {
    if (!email || !emailRegex.test(email)) {
      setErrorEmail("Invalid address");
      return false;
    }
    setErrorEmail(null);
    return true;
  };

  const handleEmailChange = (text: string) => {
    setEmail(text);

    if (text.trim() === "") {
      setErrorEmail("Can't be empty");
    } else {
      handleValidateEmail(text);
    }
  };

  if ((username === "" || email === "") && !editMode) {
    return (
      <View style={styles.activityIndicator}>
        <ActivityIndicator size={"large"} />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={80}
    >
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <View style={styles.container}>
          <Text style={styles.infoBoxTitle}>Mon Compte :</Text>
          <View style={styles.infoBoxContainer}>
            <Text style={styles.inputTitle}>Nom d'utilisateur</Text>
            {!editMode ? (
              <>
                <InputComponent
                  placeholder="Nom d'utilisateur"
                  value={username}
                  onChangeText={setUsername}
                  disabled={!editMode}
                />
                <Text style={styles.inputTitle}>Email</Text>
                <InputComponent
                  placeholder="Email"
                  value={email}
                  onChangeText={handleEmailChange}
                  disabled={!editMode}
                  type="email"
                  error={errorEmail}
                />
                <Text style={styles.inputTitle}>Mot de passe</Text>
                <InputComponent
                  type="password"
                  placeholder="Mot de passe"
                  value={password}
                  onChangeText={setPassword}
                  disabled={!editMode}
                />
              </>
            ) : (
              <>
                <InputComponent
                  placeholder="Nom d'utilisateur"
                  value={username}
                  onChangeText={setUsername}
                  disabled={!editMode}
                />
                <Text style={styles.inputTitle}>Email</Text>
                <InputComponent
                  placeholder="Email"
                  value={email}
                  onChangeText={handleEmailChange}
                  disabled={!editMode}
                  type="email"
                  error={errorEmail}
                />
                <Text style={styles.inputTitle}>Ancien Mot de passe</Text>
                <InputComponent
                  placeholder="Mot de passe"
                  value={lastPassword}
                  onChangeText={setLastPassword}
                  disabled={!editMode}
                  type="password"
                />
                <Text style={styles.inputTitle}>Nouveau mot de passe</Text>
                <InputComponent
                  placeholder="Nouveau mot de passe"
                  value={newPassword}
                  onChangeText={setNewPassword}
                  disabled={!editMode}
                  type="password"
                />
                <Text style={styles.inputTitle}>
                  Confirmer le nouveau mot de passe
                </Text>
                <InputComponent
                  placeholder="Confirmer le nouveau mot de passe"
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  disabled={!editMode}
                  type="password"
                />
                <View style={styles.buttonContainer}>
                  <ButtonFunctionComponent
                    text="Annuler"
                    color="red"
                    textColor="white"
                    functionAction={handleCancel}
                  />
                  <ButtonFunctionComponent
                    text="Sauvegarder"
                    color="blue"
                    textColor="white"
                    functionAction={handleConfirm}
                  />
                </View>
              </>
            )}
          </View>

          {!editMode && (
            <TouchableOpacity style={styles.editIcon} onPress={handleEdit}>
              <FontAwesome5 name="edit" size={24} color="#152F97" />
            </TouchableOpacity>
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  activityIndicator: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  infoBox: {
    backgroundColor: "#f2f2f2",
    borderRadius: 8,
    marginBottom: 10,
    marginHorizontal: 20,
    padding: 12,
  },
  infoBoxContainer: {
    marginHorizontal: 10,
    paddingHorizontal: 12,
  },
  infoBoxTitle: {
    fontSize: 20,
    fontWeight: "bold",
    marginLeft: 20,
    marginTop: 20,
    marginBottom: 10,
    color: "#152F97",
  },
  infoBoxText: {
    fontSize: 16,
    color: "#333",
  },
  inputTitle: {
    fontSize: 14,
    color: "#666",
    marginBottom: 4,
    marginTop: 8,
  },
  editIcon: {
    position: "absolute",
    right: 20,
    top: 20,
  },
  buttonContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginHorizontal: 20,
    marginTop: 20,
  },
});
