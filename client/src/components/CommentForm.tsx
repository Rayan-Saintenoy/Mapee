import React from "react";
import { View, StyleSheet, TextInput, Button, Alert } from "react-native";
import { useState } from "react";
import { AxiosInstance } from "@/src/configs/axios_config";
import filter from "@/src/constants/filter";

type Props = {
  IDToilet: string;
  fetchComments?: () => void;
};

const CommentForm = ({ IDToilet, fetchComments }: Props) => {
  const [comment, setComment] = useState("");

  const handleSubmit = async () => {
    if (filter.check(comment)) {
      Alert.alert(
        "Erreur",
        "Votre commentaire contient des propos inappropriés.",
      );
      return;
    }
    try {
      const body = {
        content: comment,
        note: 0,
        upvote: 0,
        downvote: 0,
        IDToilet: IDToilet,
        IDUser: "5c761dfc-be6f-4b36-9587-b6a137a37500",
      };

      await AxiosInstance.post("/api/comments", body);
      setComment("");
      if (fetchComments) {
        fetchComments();
      }
      Alert.alert("Merci !", "Votre commentaire a été envoyé.");
    } catch (error) {
      alert(error);
    }
  };

  return (
    <View style={styles.formContainer}>
      <View style={styles.row}>
        <TextInput
          style={[styles.input, styles.commentInput]}
          placeholder="Votre commentaire"
          value={comment}
          multiline
          onChangeText={setComment}
        />
      </View>
      <Button title="Envoyer" onPress={handleSubmit} />
    </View>
  );
};

export default CommentForm;

const styles = StyleSheet.create({
  formContainer: {
    padding: 10,
    backgroundColor: "#fff",
    borderRadius: 10,
    elevation: 5,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },
  input: {
    height: 100,
    borderColor: "#ccc",
    borderWidth: 1,
    borderRadius: 5,
    paddingHorizontal: 10,
  },
  commentInput: {
    flex: 2,
    marginLeft: 5,
  },
});
