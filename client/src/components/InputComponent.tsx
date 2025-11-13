import React from "react";
import { StyleSheet, TextInput, View, Text } from "react-native";

type InputComponentProps = {
  placeholder: string;
  value: string;
  type?: "text" | "number" | "email" | "password";
  disabled?: boolean;
  onChangeText: (text: string) => void;
  error?: string | null;
};

const InputComponent = ({
  placeholder,
  value,
  onChangeText,
  type = "text",
  disabled = false,
  error = null,
}: InputComponentProps) => {
  return (
    <View style={styles.container}>
      <TextInput
        placeholder={placeholder}
        style={[
          disabled ? styles.inputDisabled : styles.input,
          error ? styles.inputError : null,
        ]}
        value={value}
        onChangeText={onChangeText}
        keyboardType={
          type === "number"
            ? "numeric"
            : type === "email"
              ? "email-address"
              : "default"
        }
        editable={!disabled}
        secureTextEntry={type === "password"}
      />
      {error ? <Text style={styles.errorText}>{error}</Text> : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 5,
  },

  input: {
    height: 50,
    backgroundColor: "#f2f2f2",
    borderColor: "#ccc",
    borderWidth: 1,
    borderRadius: 5,
    paddingHorizontal: 10,
  },
  inputDisabled: {
    height: 50,
    backgroundColor: "#e0e0e0",
    borderColor: "#ccc",
    borderWidth: 1,
    borderRadius: 5,
    paddingHorizontal: 10,
  },
  errorText: {
    color: "red",
    marginTop: 2,
    fontSize: 12,
  },
  inputError: {
    borderColor: "red",
  },
});

export default InputComponent;
