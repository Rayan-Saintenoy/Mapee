import React, { useEffect, useState } from "react";
import ButtonFunctionComponent from "@/src/components/Buttons/ButtonFunctionComponent";
import { Modal, View, Text, StyleSheet, TouchableOpacity } from "react-native";
import AntDesign from "@expo/vector-icons/AntDesign";
import { AxiosInstance } from "@/src/configs/axios_config";
import { useAuth } from "@/src/context/auth_context";

type ReportModalProps = {
  visible: boolean;
  onClose: () => void;
  toiletId: string;
  type?: "report" | "end";
  onReportSubmitted?: () => void;
};

const ReportModal = ({
  visible,
  onClose,
  toiletId,
  type,
  onReportSubmitted,
}: ReportModalProps) => {
  const [IDUser, setIDUser] = useState<string | null>(null);
  const auth = useAuth();

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const response = await AxiosInstance.get("api/users/me");
        setIDUser(response.data.ID);
      } catch {
        setIDUser(null);
      }
    };
    if (auth.isAuthenticated) {
      fetchUserData();
    } else {
      setIDUser(null);
    }
  }, [auth.isAuthenticated]);

  const handleReport = async () => {
    if (!IDUser) return;
    try {
      if (type == "report") {
        await AxiosInstance.patch(`api/toilets/incidents/${toiletId}`, {
          isReport: true,
          IDUser,
        });
      } else if (type == "end") {
        await AxiosInstance.patch(`api/toilets/incidents/${toiletId}`, {
          isReport: false,
          IDUser,
        });
      }
      // Close the modal first before triggering the refresh
      onClose();
      // Then call the callback to update the parent component
      if (onReportSubmitted) {
        onReportSubmitted();
      }
    } catch (error) {
      console.error("Error reporting toilet:", error);
      onClose();
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="fade"
      onRequestClose={onClose}
      transparent
    >
      <View style={styles.overlay}>
        <View style={styles.modalBox}>
          <View style={styles.header}>
            <Text style={styles.title}>
              {type === "report"
                ? "Signaler un problème"
                : "Signaler une fin d'incident"}
            </Text>
            <TouchableOpacity onPress={onClose}>
              <AntDesign name="closecircle" size={28} color="black" />
            </TouchableOpacity>
          </View>

          <Text style={styles.label}>
            {type === "report"
              ? "Les signalements permettent d'indiquer que les toilettes sur ce point ne sont pas utilisables ou n'existent pas."
              : "Les signalements de fin d'incident permettent d'indiquer que les toilettes sur ce point sont à nouveau utilisables."}
          </Text>
          <Text style={styles.label}>
            {type === "report"
              ? "Voulez-vous vraiment signaler ce point toilette ?"
              : "Les toilette sont-elles utilisables ?"}
          </Text>

          <View style={styles.buttonContainer}>
            <ButtonFunctionComponent
              text="Non"
              color="red"
              textColor="white"
              functionAction={onClose}
            />
            <ButtonFunctionComponent
              text="Oui"
              color="blue"
              textColor="white"
              functionAction={handleReport}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalBox: {
    width: 340,
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.18,
    shadowRadius: 8,
    elevation: 8,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottomWidth: 1,
    borderColor: "#ececec",
    paddingBottom: 12,
    marginBottom: 18,
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
  },
  label: {
    fontSize: 16,
    color: "#333",
    marginBottom: 8,
    marginTop: 8,
  },
  buttonContainer: {
    marginTop: 24,
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-around",
  },
  button: {
    backgroundColor: "#2563eb",
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 10,
    minWidth: 160,
    alignItems: "center",
  },
  buttonText: {
    color: "#fff",
    fontWeight: "bold",
  },
});

export default ReportModal;
