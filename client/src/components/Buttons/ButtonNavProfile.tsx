import { Text, TouchableOpacity } from "react-native";
import FontAwesome5 from "@expo/vector-icons/FontAwesome5";
import { useRouter } from "expo-router";

type ButtonMyProfileProps = {
  icon: string;
  text: string;
  to?: string;
  action?: () => void;
};

const ButtonNavProfile = ({ icon, text, to, action }: ButtonMyProfileProps) => {
  const router = useRouter();

  const handlePress = () => {
    if (action) action();
    if (to) router.push(to);
  };

  return (
    <TouchableOpacity
      style={styles.buttonContainer}
      activeOpacity={0.6}
      onPress={handlePress}
    >
      <FontAwesome5 name={icon} size={24} color="#444" />
      <Text style={styles.buttonText}>{text}</Text>
    </TouchableOpacity>
  );
};

const styles = {
  buttonContainer: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderBottomWidth: 1,
    borderColor: "#ccc",
    width: "100%",
    gap: 12,
  },
  buttonText: {
    color: "#444",
  },
};

export default ButtonNavProfile;
