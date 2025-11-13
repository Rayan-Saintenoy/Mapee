import { AxiosInstance } from "@/src/configs/axios_config";
import React, { useEffect, useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  TextInput,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import filter from "@/src/constants/filter";

export default function MyComments(): React.JSX.Element {
  type Comment = {
    username: string;
    content?: string;
    upvotes: number;
    downvotes: number;
    toiletTitle: string;
    commentID: string;
  };
  const [comments, setComments] = useState<Comment[]>([]);
  const [IDUser, setIDUser] = useState("");

  const [editingCommentId, setEditingCommentId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState("");

  useEffect(() => {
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
    fetchUserData();
  }, []);

  useEffect(() => {
    const fetchComments = async () => {
      if (!IDUser) return;

      try {
        const response = await AxiosInstance.get(
          `api/comments/byuser/${IDUser}`,
        );
        if (response.data && response.data.length > 0) {
          setComments(
            response.data.map((item: any) => ({
              username: item.user.username,
              commentID: item.ID,
              content: item.content,
              upvotes: item.upvote,
              downvotes: item.downvote,
              toiletTitle: item.toilet.title,
            })),
          );
        }
      } catch (error) {
        console.error(
          "Erreur lors de la récupération des commentaires :",
          error,
        );
        Alert.alert(
          "Erreur",
          "Une erreur s'est produite lors de la récupération des commentaires.",
        );
      }
    };
    fetchComments();
  }, [IDUser]);

  const handleDeleteComment = async (commentID: string) => {
    Alert.alert(
      "Confirmer la suppression",
      "Êtes-vous sûr de vouloir supprimer ce commentaire ?",
      [
        {
          text: "Annuler",
          style: "cancel",
        },
        {
          text: "Supprimer",
          onPress: async () => {
            try {
              await AxiosInstance.delete(`api/comments/${commentID}`);
              setComments((prevComments) =>
                prevComments.filter(
                  (comment) => comment.commentID !== commentID,
                ),
              );
              Alert.alert("Succès", "Commentaire supprimé avec succès.");
            } catch (error) {
              console.error(
                "Erreur lors de la suppression du commentaire :",
                error,
              );
              Alert.alert(
                "Erreur",
                "Une erreur s'est produite lors de la suppression du commentaire.",
              );
            }
          },
          style: "destructive",
        },
      ],
    );
  };

  const handleEditComment = async (commentID: string, content: string) => {
    setEditingCommentId(commentID);
    setEditContent(content);
  };

  const handleSaveEdit = async () => {
    if (!editingCommentId) return;

    try {
      if (filter.check(editContent)) {
        Alert.alert(
          "Erreur",
          "Votre commentaire contient des propos inappropriés.",
        );
        return;
      }
      await AxiosInstance.put(`api/comments/${editingCommentId}`, {
        content: editContent,
        note: 5, // Note conservée (vous pouvez aussi récupérer la note existante)
      });

      setComments((prevComments) =>
        prevComments.map((comment) =>
          comment.commentID === editingCommentId
            ? { ...comment, content: editContent }
            : comment,
        ),
      );

      setEditingCommentId(null);
      setEditContent("");
      Alert.alert("Succès", "Commentaire modifié avec succès.");
    } catch (error) {
      console.error("Erreur lors de la modification du commentaire :", error);
      Alert.alert(
        "Erreur",
        "Une erreur s'est produite lors de la modification du commentaire.",
      );
    }
  };

  const handleCancelEdit = () => {
    setEditingCommentId(null);
    setEditContent("");
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={80}
    >
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <View style={commentStyle.container}>
          <View>
            {comments
              .filter((comment) => comment.content)
              .map((comment, index) => (
                <View key={index} style={commentStyle.commentBox}>
                  <View style={commentStyle.commentHeader}>
                    <Text style={commentStyle.commentUsername}>
                      {comment.toiletTitle}
                    </Text>
                    <View style={commentStyle.actionButtons}>
                      <TouchableOpacity
                        onPress={() =>
                          handleEditComment(comment.commentID, comment.content)
                        }
                        style={commentStyle.editButton}
                        disabled={editingCommentId !== null}
                      >
                        <Ionicons
                          name="pencil-outline"
                          size={20}
                          color="#0066cc"
                        />
                      </TouchableOpacity>
                      <TouchableOpacity
                        onPress={() => handleDeleteComment(comment.commentID)}
                        style={commentStyle.deleteButton}
                      >
                        <Ionicons name="trash-outline" size={20} color="red" />
                      </TouchableOpacity>
                    </View>
                  </View>

                  {editingCommentId === comment.commentID ? (
                    <View style={commentStyle.editContainer}>
                      <TextInput
                        style={commentStyle.editInput}
                        value={editContent}
                        onChangeText={setEditContent}
                        multiline
                      />
                      <View style={commentStyle.editButtons}>
                        <TouchableOpacity
                          style={[
                            commentStyle.button,
                            commentStyle.cancelButton,
                          ]}
                          onPress={handleCancelEdit}
                        >
                          <Text style={commentStyle.buttonText}>Annuler</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                          style={[commentStyle.button, commentStyle.saveButton]}
                          onPress={handleSaveEdit}
                        >
                          <Text style={commentStyle.buttonText}>
                            Enregistrer
                          </Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  ) : (
                    <>
                      <Text style={commentStyle.commentContent}>
                        {comment.content}
                      </Text>
                      <Text style={commentStyle.commentVotes}>Réactions: </Text>
                      <View style={commentStyle.commentVotes}>
                        <Text>{comment.upvotes} Positives</Text>
                        <Text>{comment.downvotes} Négatives</Text>
                      </View>
                    </>
                  )}
                </View>
              ))}
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const commentStyle = StyleSheet.create({
  // ---------- Page Styles ---------- //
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
  // ---------- Comment Styles ---------- //
  commentSection: {
    display: "flex",
    flexDirection: "column",
    marginTop: 0,
    marginBottom: 30,
    gap: 10,
  },

  commentHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 5,
  },

  deleteButton: {
    padding: 5,
  },

  commentContent: {
    fontSize: 14,
    color: "#333",
    marginBottom: 5,
  },

  commentUsername: {
    fontWeight: "bold",
    fontSize: 16,
    color: "#333",
    marginBottom: 5,
  },

  commentVotes: {
    fontSize: 12,
    display: "flex",
    flexDirection: "row",
    justifyContent: "space-between",
    color: "#666",
    marginTop: 5,
  },

  commentBox: {
    backgroundColor: "#f2f2f2",
    padding: 10,
    borderRadius: 8,
    marginBottom: 10,
  },

  actionButtons: {
    flexDirection: "row",
    alignItems: "center",
  },

  editButton: {
    padding: 5,
    marginRight: 10,
  },

  editContainer: {
    marginTop: 5,
    marginBottom: 10,
  },

  editInput: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 5,
    padding: 10,
    minHeight: 80,
    backgroundColor: "#fff",
    marginBottom: 10,
  },

  editButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
  },

  button: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 5,
    alignItems: "center",
    flex: 1,
    marginHorizontal: 5,
  },

  saveButton: {
    backgroundColor: "#4CAF50",
  },

  cancelButton: {
    backgroundColor: "#f44336",
  },

  buttonText: {
    color: "white",
    fontWeight: "bold",
  },
});
