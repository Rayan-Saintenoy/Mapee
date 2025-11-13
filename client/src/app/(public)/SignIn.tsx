import React from "react";
import {
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import { useRouter } from "expo-router";
import { useAuth } from "@/src/context/auth_context";
import { Controller, useForm } from "react-hook-form";
import { AxiosInstance } from "@/src/configs/axios_config";

type Inputs = {
  mail: string;
  password: string;
};

export default function SignIn() {
  const auth = useAuth();
  const router = useRouter();

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<Inputs>();

  const onSubmit = async (data: Inputs) => {
    try {
      const requestData = {
        mail: data.mail,
        password: data.password,
      };

      const response = await AxiosInstance.post(
        "/api/auth/sign-in",
        requestData,
      );

      if (response.status == 400) {
        alert("Identifiants incorrects. Veuillez réessayer.");
        return;
      }

      const { accessToken, refreshToken } = response.data;

      auth.login(accessToken, refreshToken);
    } catch (error) {
      console.error("Erreur lors de la connexion :", error);
      alert(
        "Une erreur s'est produite. Veuillez vérifier les données et réessayer.",
      );
    }
  };

  return (
    <View style={styles.screen}>
      <KeyboardAwareScrollView
        contentContainerStyle={styles.scrollContainer}
        enableOnAndroid
        keyboardShouldPersistTaps="handled"
        extraScrollHeight={80}
      >
        <View style={styles.innerContainer}>
          <View style={styles.card}>
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Adresse email</Text>
              <Controller
                name="mail"
                control={control}
                rules={{ required: true }}
                render={({ field: { onChange, onBlur, value } }) => (
                  <TextInput
                    style={styles.input}
                    onBlur={onBlur}
                    onChangeText={onChange}
                    value={value}
                    keyboardType="email-address"
                    autoCapitalize="none"
                  />
                )}
              />
              {errors.mail && (
                <Text style={styles.errorText}>
                  Le champ "adresse mail" est obligatoire.
                </Text>
              )}
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Mot de passe</Text>
              <Controller
                name="password"
                control={control}
                rules={{ required: true }}
                render={({ field: { onChange, onBlur, value } }) => (
                  <TextInput
                    style={styles.input}
                    onBlur={onBlur}
                    onChangeText={onChange}
                    value={value}
                    secureTextEntry
                  />
                )}
              />
              {errors.password && (
                <Text style={styles.errorText}>
                  Le champ "mot de passe" est obligatoire.
                </Text>
              )}
            </View>
          </View>

          <View style={styles.buttonRow}>
            <TouchableOpacity
              onPress={() => router.push("/SignUp")}
              style={[styles.button, styles.cancelButton]}
            >
              <Text style={styles.cancelText}>S'inscrire</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handleSubmit(onSubmit)}
              style={[styles.button, styles.confirmButton]}
            >
              <Text style={styles.confirmText}>Se connecter</Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAwareScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#d9d9d9",
  },
  scrollContainer: {
    flexGrow: 1,
  },
  innerContainer: {
    flex: 1,
    justifyContent: "center",
    padding: 20,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 24,
    paddingHorizontal: 28,
    paddingVertical: 32,
    marginBottom: 32,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 18,
    fontWeight: "500",
    marginBottom: 8,
    color: "#000",
  },
  input: {
    backgroundColor: "#efefef",
    color: "#000",
    borderRadius: 20,
    padding: 16,
    fontSize: 16,
  },
  errorText: {
    color: "red",
    fontSize: 14,
    marginTop: 4,
  },
  buttonRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  button: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    marginHorizontal: 8,
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 3,
  },
  cancelButton: {
    backgroundColor: "#fff",
  },
  confirmButton: {
    backgroundColor: "#007bff",
    color: "#fff",
  },
  cancelText: {
    color: "#000",
    fontWeight: "600",
    fontSize: 16,
  },
  confirmText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 16,
  },
});
