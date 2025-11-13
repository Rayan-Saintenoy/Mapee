import React from "react";
import { StyleSheet, Text, TouchableOpacity } from "react-native";

type ButtonFunctionComponentProps = {
  text: string;
  color: "yellow" | "green" | "red" | "blue";
  textColor?: "black" | "white";
  functionAction?: () => void;
};

const ButtonFunctionComponent = ({
  text,
  color,
  functionAction,
  textColor,
}: ButtonFunctionComponentProps) => {
  return (
    <TouchableOpacity
      style={[
        buttonStyles.button,
        {
          borderColor: color,
          backgroundColor:
            color === "blue"
              ? "#152F97"
              : color === "green"
                ? "#5ab62f"
                : color === "yellow"
                  ? "#FFE436"
                  : "#ff4d4d",
        },
      ]}
      onPress={functionAction}
    >
      <Text
        style={[
          buttonStyles.text,
          textColor === "white" ? { color: "white" } : { color: "black" },
        ]}
      >
        {text}
      </Text>
    </TouchableOpacity>
  );
};

const buttonStyles = StyleSheet.create({
  button: {
    borderWidth: 1,
    borderRadius: 10,
    width: "45%",
    padding: 10,
    alignItems: "center",
  },
  text: {
    color: "black",
    fontWeight: "500",
  },
});

export default ButtonFunctionComponent;
