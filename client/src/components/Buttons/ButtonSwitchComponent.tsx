import React, { useState } from "react";
import { StyleSheet, Text, TouchableOpacity } from "react-native";

type ButtonSwitchComponentProps = {
  buttonActive: boolean;
  text: string;
  onPress: () => void;
};

const ButtonSwitchComponent = ({
  buttonActive,
  text,
  onPress,
}: ButtonSwitchComponentProps) => {
  const [isActive, setIsActive] = useState(buttonActive);

  function handlePress() {
    setIsActive(!isActive);
    onPress();
  }

  return (
    <TouchableOpacity
      style={isActive ? buttonStyles.buttonActive : buttonStyles.button}
      onPress={handlePress}
    >
      <Text style={isActive ? buttonStyles.textActive : buttonStyles.text}>
        {text}
      </Text>
    </TouchableOpacity>
  );
};

const buttonStyles = StyleSheet.create({
  button: {
    backgroundColor: "#f2f2f2",
    borderColor: "#ccc",
    borderWidth: 1,
    borderRadius: 10,
    width: "45%",
    padding: 10,
    alignItems: "center",
  },
  buttonActive: {
    backgroundColor: "#2B48BA",
    borderColor: "#2B48BA",
    borderWidth: 1,
    borderRadius: 10,
    padding: 10,
    width: "45%",
    alignItems: "center",
  },
  text: {
    color: "black",
  },
  textActive: {
    color: "white",
  },
});

export default ButtonSwitchComponent;
