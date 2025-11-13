import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  TextInput,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import FontAwesome5 from "@expo/vector-icons/FontAwesome5";
import { AxiosInstance } from "@/src/configs/axios_config";
import filter from "@/src/constants/filter";

type CommentProps = {
  index: number;
  IDUser: string | null;
  comment: {
    username: string;
    content?: string;
    upvotes: number;
    downvotes: number;
    commentID: string;
    reporters?: { user_id: string }[];
  };
  username: string | null;
  handleCommentVote: (
    commentID: string,
    voteType: "upvote" | "downvote",
  ) => void;
  handleReportComment: (commentID: string) => void;
  fetchComments?: () => void;
};

const CommentTemplate = ({
  index,
  comment,
  IDUser,
  username,
  handleCommentVote,
  handleReportComment,
  fetchComments,
}: CommentProps) => {
  const [comments, setComments] = useState<CommentProps[]>([]);
  const [editingCommentId, setEditingCommentId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState("");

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
                  (comment) => comment.comment.commentID !== commentID,
                ),
              );
              if (fetchComments) {
                fetchComments();
              }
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

  const handleEditComment = async (commentID: string) => {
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
      });

      setComments((prevComments) =>
        prevComments.map((comment) =>
          comment.comment.commentID === editingCommentId
            ? { ...comment, content: editContent }
            : comment,
        ),
      );

      setEditingCommentId(null);
      setEditContent("");
      if (fetchComments) {
        fetchComments();
      }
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
    <View>
      <View key={index} style={modal.commentBox}>
        <View style={modal.commentHeader}>
          <Text style={modal.commentUsername}>
            {comment.username.charAt(0).toUpperCase() +
              comment.username.slice(1)}{" "}
            :
          </Text>

          {!comment.reporters?.some(
            (reporter) => reporter.user_id === IDUser,
          ) && comment.username !== username ? (
            <TouchableOpacity
              style={modal.reportButton}
              onPress={() => handleReportComment(comment.commentID)}
            >
              <Ionicons name="flag-outline" size={20} color="red" />
            </TouchableOpacity>
          ) : null}

          {comment.username === username ? (
            <View style={modal.actionButtons}>
              <TouchableOpacity
                onPress={() => handleEditComment(comment.commentID)}
                style={modal.editButton}
                disabled={editingCommentId !== null}
              >
                <Ionicons name="pencil-outline" size={20} color="#0066cc" />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => handleDeleteComment(comment.commentID)}
                style={modal.deleteButton}
              >
                <Ionicons name="trash-outline" size={20} color="red" />
              </TouchableOpacity>
            </View>
          ) : null}
        </View>
        <View style={modal.commentMain}>
          <Text style={modal.commentContent}>{comment.content}</Text>

          <View style={modal.commentVotes}>
            <View
              style={{
                flexDirection: "column",
                alignItems: "center",
              }}
            >
              <TouchableOpacity
                onPress={() => handleCommentVote(comment.commentID, "upvote")}
              >
                <FontAwesome5 name="arrow-up" size={24} color="green" />
              </TouchableOpacity>

              <Text style={{ fontSize: 16 }}>
                {comment.upvotes - comment.downvotes}
              </Text>

              <TouchableOpacity
                onPress={() => handleCommentVote(comment.commentID, "downvote")}
              >
                <FontAwesome5 name="arrow-down" size={24} color="red" />
              </TouchableOpacity>
            </View>
            <Text style={modal.numberOfVotes}>
              ({comment.upvotes + comment.downvotes} avis)
            </Text>
          </View>
        </View>
        {editingCommentId === comment.commentID ? (
          <View style={modal.editContainer}>
            <TextInput
              style={modal.editInput}
              value={editContent}
              onChangeText={setEditContent}
              multiline
            />
            <View style={modal.editButtons}>
              <TouchableOpacity
                style={[modal.button, modal.cancelButton]}
                onPress={handleCancelEdit}
              >
                <Text style={modal.buttonText}>Annuler</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[modal.button, modal.saveButton]}
                onPress={handleSaveEdit}
              >
                <Text style={modal.buttonText}>Enregistrer</Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <></>
        )}
      </View>
    </View>
  );
};

export default CommentTemplate;

const modal = StyleSheet.create({
  commentMain: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    flex: 1,
  },
  commentContent: {
    maxWidth: "70%",
    flex: 1,
    marginLeft: 5,
    width: "auto",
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
    alignContent: "center",
    alignItems: "center",
    color: "#666",
    marginTop: 5,
  },
  commentActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginTop: 8,
  },
  commentBox: {
    backgroundColor: "#f2f2f2",
    padding: 10,
    borderRadius: 8,
    marginBottom: 10,
  },
  numberOfVotes: {
    fontSize: 12,
    color: "#666",
  },
  reportButton: {
    flexDirection: "row",
    alignItems: "flex-start",
    padding: 5,
  },
  actionButtons: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },

  editButton: {
    padding: 5,
    marginRight: 10,
  },

  deleteButton: {
    padding: 5,
  },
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
