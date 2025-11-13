import ButtonFunctionComponent from "@/src/components/Buttons/ButtonFunctionComponent";
import CommentTemplate from "@/src/components/Comment";
import CommentForm from "@/src/components/CommentForm";
import EditToiletContent from "@/src/components/EditToiletContent";
import PhotoCarousel from "@/src/components/PhotoCarousel";
import { AxiosInstance } from "@/src/configs/axios_config";
import { useAuth } from "@/src/context/auth_context";
import AntDesign from "@expo/vector-icons/AntDesign";
import FontAwesome5 from "@expo/vector-icons/FontAwesome5";
import Icon from "@expo/vector-icons/MaterialIcons";
import * as Location from "expo-location";

import ReportModal from "@/src/components/ReportModal";
import React, { useEffect, useRef, useState } from "react";
import {
  Alert,
  Animated,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import rateIcon1 from "../assets/rates/rate-1.svg";
import rateIcon2 from "../assets/rates/rate-2.svg";
import rateIcon3 from "../assets/rates/rate-3.svg";
import rateIcon4 from "../assets/rates/rate-4.svg";
import rateIcon5 from "../assets/rates/rate-5.svg";
import AddPhotoModal from "./AddPhotoModal";
import { get } from "react-native/Libraries/TurboModule/TurboModuleRegistry";

const rateIcon = {
  1: rateIcon1,
  2: rateIcon2,
  3: rateIcon3,
  4: rateIcon4,
  5: rateIcon5,
};

type DetailsToiletModalProps = {
  detailsModalVisible: boolean;
  setDetailsModalVisible: (visible: boolean) => void;
  toiletId: string;
  setDestination: (coords: { latitude: number; longitude: number }) => void;
  shouldStartNavigation: boolean;
  setShouldStartNavigation?: (state: boolean) => void;
};

type Voter = {
  IDUser: string;
  voteType: "upvote" | "downvote";
};

type Comment = {
  commentID: string;
  username: string;
  content?: string;
  upvotes: number;
  downvotes: number;
  voters: Voter[];
  reporters?: { user_id: string }[];
  IDToilet: string;
};

type Photo = {
  ID: string;
  title: string;
  data: Base64URLString;
  mimeType: string;
  fileName: string;
  createdAt: string;
  IDToilet: string;
  IDUser: string;
  username: string;
};

const DetailsToiletModal = ({
  detailsModalVisible,
  setDetailsModalVisible,
  toiletId,
  setDestination,
  shouldStartNavigation,
  setShouldStartNavigation,
}: DetailsToiletModalProps) => {
  const auth = useAuth();
  const [toiletDetails, setToiletDetails] = useState<any>(null);
  const [toiletStatus, setToiletStatus] = useState<"UP" | "MID" | "DOWN">(
    "DOWN",
  );
  const [isEditing, setIsEditing] = useState(false);
  const handleModalClose = () => setDetailsModalVisible(false);
  const [formattedAddress, setFormattedAddress] = useState<string | null>(null);
  const [displayComments, setDisplayComments] = useState<boolean>(false);
  const [comments, setComments] = useState<Comment[]>([]);
  const [IDUser, setIDUser] = useState<string | null>(null);
  const [selectedRate, setSelectedRate] = useState<number | null>(null);
  const [previousRate, setPreviousRate] = useState<number | null>(null);
  const [newRate, setNewRate] = useState<number | null>(null);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const scrollRef = useRef<ScrollView>(null);
  const [modalAddPhotoVisible, setModalAddPhotoVisible] = useState(false);
  const [IDPhoto, setIDPhoto] = useState<string>("");
  const [reportModalVisible, setReportModalVisible] = useState(false);
  const [addedCommentsHeight, setAddedCommentsHeight] = useState(400);
  const [reportModalType, setReportModalType] = useState<"report" | "end">(
    "report",
  );
  const [username, setUsername] = useState<string | null>(null);
  const [reportData, setReportData] = useState<any>(null);
  const [reportDopdownVisible, setReportDropdownVisible] = useState(false);
  const [reportDropDownOpened, setReportDropDownOpened] = useState(false);

  // ------------------------------- Fetch User Data -------------------------------

  const fetchUserData = async () => {
    try {
      const response = await AxiosInstance.get("api/users/me");
      setIDUser(response.data.ID);
      setUsername(response.data.username);
    } catch (error) {
      console.error(
        "Erreur lors de la récupération des données utilisateur :",
        error,
      );
    }
  };

  // ------------------------------- Check User Comment -------------------------------
  const checkUserComment = async () => {
    if (!IDUser || !toiletDetails) {
      return false;
    }
    try {
      const response = await AxiosInstance.get(`api/comments/byuser/${IDUser}`);
      const comments = response.data;
      const found = comments.find(
        (comment: Comment) => comment.IDToilet === toiletDetails.IDToilet,
      );
      if (found) {
        setSelectedRate(found.note);
        setPreviousRate(found.note);
      }
      return !!found;
    } catch (error) {
      console.error(
        "Erreur lors de la récupération des commentaires de l'utilisateur :",
        error,
      );
      return false;
    }
  };

  useEffect(() => {
    if (IDUser && toiletDetails) {
      checkUserComment();
    }
  }, [IDUser, toiletDetails]);

  // ------------------------------- Destination -------------------------------

  const handleSetDestination = (coordinates: {
    latitude: number;
    longitude: number;
  }) => {
    setDetailsModalVisible(false);
    setDestination(coordinates);
    if (setShouldStartNavigation) {
      setShouldStartNavigation(true);
    }
  };

  // ------------------------------- Rate related  -------------------------------

  const handleRatePress = (rate: number) => {
    setSelectedRate(rate);
  };

  const handleConfirmRate = async () => {
    if (selectedRate !== previousRate && IDUser && toiletDetails) {
      try {
        const response = await AxiosInstance.get(
          `api/comments/byuser/${IDUser}`,
        );
        const userComment = response.data.find(
          (comment: Comment) =>
            comment.IDToilet === toiletDetails.IDToilet && !comment.content,
        );
        if (userComment) {
          await AxiosInstance.put(`api/comments/${userComment.ID}`, {
            note: selectedRate,
          });
        } else {
          await AxiosInstance.post("api/comments", {
            content: "",
            note: selectedRate,
            upvote: 0,
            downvote: 0,
            IDToilet: toiletDetails.ID,
            IDUser: IDUser,
          });
        }
        setPreviousRate(selectedRate);
      } catch (error) {
        console.error(
          "Erreur lors de la mise à jour ou création de la note :",
          error,
        );
      }
    }
  };

  // ------------------------------- Toilet details related -------------------------------

  async function getToiletDetails() {
    if (!toiletId) {
      alert("Erreur : données manquantes.");
      return;
    }
    try {
      const response = await AxiosInstance.get(`api/toilets/${toiletId}`);
      setToiletDetails(response.data);

      try {
        const incidentsResponse = await AxiosInstance.get(
          `api/toilets/incidents/${toiletId}`,
        );
        setReportData(incidentsResponse.data);
      } catch (incidentError) {
        console.error(
          "Error lors de la récupération des incidents:",
          incidentError,
        );
      }
    } catch (error) {
      console.error("Erreur :", error);
      alert("Une erreur s'est produite lors de la récupération des données.");
    }
  }

  async function getToiletStatus() {
    if (!toiletId) {
      alert("Erreur : données manquantes.");
      return;
    }

    try {
      const response = await AxiosInstance.get(
        `api/toilets/incidents/${toiletId}`,
      );
      setToiletStatus(response.data.status);
    } catch (error) {
      console.error("Erreur :", error);
      alert("Une erreur s'est produite lors de la récupération du status.");
    }
  }

  async function fetchPhotos() {
    if (!toiletId) {
      alert("Erreur : données manquantes.");
      return;
    }
    try {
      const response = await AxiosInstance.get(
        `api/photos/bytoilet/${toiletId}`,
      );
      setPhotos(response.data);
    } catch (error) {
      console.error("Erreur lors de la récupération des photos :", error);
    }
  }

  useEffect(() => {
    if (toiletId && detailsModalVisible) {
      getToiletDetails();
      getToiletStatus();
      fetchPhotos();
    }
  }, [toiletId, detailsModalVisible]);

  // ------------------------------- Fetch Incidents -------------------------------

  useEffect(() => {
    if (!toiletDetails) return;

    const fetchIncidents = async () => {
      try {
        const response = await AxiosInstance.get(
          `api/toilets/incidents/${toiletDetails.ID}`,
        );
        setReportData(response.data);
      } catch (error) {
        console.error("Error lors de la récupération des incidents:", error);
      }
    };
    fetchIncidents();
  }, [toiletDetails]);

  async function fetchAddress() {
    if (toiletDetails?.location?.coordinates?.length === 2) {
      const [latitude, longitude] = toiletDetails.location.coordinates;
      try {
        const address = await Location.reverseGeocodeAsync({
          latitude,
          longitude,
        });

        if (address.length > 0) {
          const addr = address[0];
          const formatted = `${addr.name ?? ""} ${addr.street ?? ""},\n${
            addr.postalCode ?? ""
          } ${addr.city ?? ""}`;
          setFormattedAddress(formatted.trim());
        }
      } catch (err) {
        console.error("Erreur de géocodage :", err);
      }
    }
  }

  useEffect(() => {
    fetchAddress();
  }, [toiletDetails]);

  // ------------------------------- Comments related -------------------------------

  const handleToggleComments = async () => {
    if (!displayComments) {
      fetchComments();
    }

    scrollRef.current?.scrollToEnd({
      animated: true,
    });

    setDisplayComments((prev) => !prev);
  };

  const fetchComments = async () => {
    if (!toiletId) {
      Alert.alert("Erreur", "Identifiant de toilette manquant.");
      return;
    } else {
      try {
        const response = await AxiosInstance.get(
          `api/comments/bytoilet/${toiletId}`,
        );

        if (response.data && response.data.length > 0) {
          setComments(
            response.data.map((item: any) => ({
              username: item.user.username,
              commentID: item.ID,
              content: item.content,
              upvotes: item.upvote,
              downvotes: item.downvote,
              reporters: item.reporters,
            })),
          );
          setAddedCommentsHeight(400 + response.data.length * 400);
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
    }
  };

  useEffect(() => {
    if (auth.isAuthenticated) {
      fetchUserData();
    }
  }, []);

  const handleCommentVote = async (
    commentID: string,
    voteType: "upvote" | "downvote",
  ) => {
    if (!IDUser) {
      Alert.alert(
        "Erreur",
        "Vous devez être connecté pour effectuer cette action.",
      );
      return;
    }

    try {
      const { data } = await AxiosInstance.patch<{
        comment: {
          ID: string;
          upvote: number;
          downvote: number;
        };
      }>(`/api/comments/${commentID}/vote`, {
        IDUser,
        voteType,
      });

      const updated = data.comment;

      setComments((prev) =>
        prev.map((c) => {
          if (c.commentID !== updated.ID) return c;

          return {
            ...c,
            upvotes: updated.upvote,
            downvotes: updated.downvote,
          };
        }),
      );
    } catch (error) {
      console.error("Erreur lors du vote :", error);
      Alert.alert("Erreur", "Impossible d'enregistrer le vote.");
    }
  };

  // ------------------------------- Report comments related -------------------------------

  const handleReportComment = async (commentID: string) => {
    if (!IDUser) {
      Alert.alert(
        "Erreur",
        "Vous devez être connecté pour signaler un commentaire.",
      );
      return;
    }

    try {
      const response = await AxiosInstance.post(
        `api/comments/${commentID}/report`,
        {
          IDUser,
        },
      );

      if (response.data.deleted) {
        Alert.alert(
          "Commentaire supprimé",
          "Ce commentaire a été automatiquement supprimé en raison de nombreux signalements.",
        );
        fetchComments();
      } else {
        Alert.alert(
          "Signalement",
          "Merci pour votre signalement. Notre équipe va examiner ce commentaire.",
        );
        fetchComments();
      }
    } catch (error: any) {
      if (error.response?.status === 400) {
        Alert.alert("Information", "Vous avez déjà signalé ce commentaire.");
      } else {
        console.error("Erreur lors du signalement du commentaire :", error);
        Alert.alert("Erreur", "Impossible de signaler ce commentaire.");
      }
    }
  };

  // ------------------------------- Delete toilet -------------------------------

  const handleDeleteToilet = async () => {
    if (!toiletDetails || !IDUser) return;

    Alert.alert(
      "Confirmation de suppression",
      "Êtes-vous sûr de vouloir supprimer ces toilettes ? Cette action est irréversible.",
      [
        {
          text: "Annuler",
          style: "cancel",
        },
        {
          text: "Supprimer",
          onPress: async () => {
            try {
              await AxiosInstance.delete(`api/toilets/${toiletDetails.ID}`);
              Alert.alert(
                "Succès",
                "Les toilettes ont été supprimées avec succès",
              );
              handleModalClose();
            } catch (error) {
              console.error(
                "Erreur lors de la suppression des toilettes:",
                error,
              );
              Alert.alert("Erreur", "Impossible de supprimer ces toilettes");
            }
          },
          style: "destructive",
        },
      ],
    );
  };
  // ------------------------------- Photos Related -------------------------------

  // ------------------------------- Modal Template -------------------------------

  // ------------------------------- Accordion Logic -------------------------------

  const [opened, setOpened] = useState(false);
  const [animation] = useState(new Animated.Value(0));
  const toggleAccordion = () => {
    if (!opened) {
      Animated.timing(animation, {
        toValue: 1,
        duration: 100,
        useNativeDriver: false,
      }).start();
    } else {
      Animated.timing(animation, {
        toValue: 0,
        duration: 100,
        useNativeDriver: false,
      }).start();
    }
    setOpened(!opened);
  };
  const heightAnimationInterpolation = animation.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 500],
  });

  // Rating accordion state
  const [ratingOpened, setRatingOpened] = useState(false);
  const [ratingAnimation] = useState(new Animated.Value(0));
  const toggleRatingAccordion = () => {
    if (!ratingOpened) {
      Animated.timing(ratingAnimation, {
        toValue: 1,
        duration: 100,
        useNativeDriver: false,
      }).start();
    } else {
      Animated.timing(ratingAnimation, {
        toValue: 0,
        duration: 100,
        useNativeDriver: false,
      }).start();
    }
    setRatingOpened(!ratingOpened);
  };
  const ratingHeightAnimationInterpolation = ratingAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 400],
  });

  // Comments accordion state
  const [commentsOpened, setCommentsOpened] = useState(false);
  const [commentsAnimation] = useState(new Animated.Value(0));
  const toggleCommentsAccordion = () => {
    if (!commentsOpened) {
      Animated.timing(commentsAnimation, {
        toValue: 1,
        duration: 100,
        useNativeDriver: false,
      }).start();
      fetchComments();
    } else {
      Animated.timing(commentsAnimation, {
        toValue: 0,
        duration: 100,
        useNativeDriver: false,
      }).start();
    }
    setCommentsOpened(!commentsOpened);
  };

  const commentsHeightAnimationInterpolation = commentsAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: [0, addedCommentsHeight],
  });

  // photos accordion state
  const [photosOpened, setPhotosOpened] = useState(false);
  const [photosAnimation] = useState(new Animated.Value(0));

  const togglePhotosAccordion = () => {
    if (!photosOpened) {
      Animated.timing(photosAnimation, {
        toValue: 1,
        duration: 100,
        useNativeDriver: false,
      }).start();
    } else {
      Animated.timing(photosAnimation, {
        toValue: 0,
        duration: 100,
        useNativeDriver: false,
      }).start();
    }
    setPhotosOpened(!photosOpened);
  };

  const photosHeightAnimationInterpolation = photosAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 300],
  });

  return (
    <Modal
      animationType="slide"
      visible={detailsModalVisible}
      onRequestClose={handleModalClose}
      presentationStyle="pageSheet"
      hardwareAccelerated={true}
    >
      <SafeAreaView style={modal.safeArea}>
        <View style={modal.container}>
          <View style={modal.header}>
            <Text style={modal.title}>
              {isEditing ? "Modifier les toilettes" : "Détails des toilettes :"}
            </Text>
            <TouchableOpacity
              onPress={() => {
                setIsEditing(false);
                handleModalClose();
              }}
            >
              <AntDesign name="closecircle" size={28} color="black" />
            </TouchableOpacity>
          </View>

          <View style={{ flex: 1, position: "relative" }}>
            {isEditing && toiletDetails ? (
              <EditToiletContent
                photos={photos}
                toilet={toiletDetails}
                address={formattedAddress || toiletDetails.title}
                toiletId={toiletId}
                onCancel={() => setIsEditing(false)}
                onSaved={() => {
                  setIsEditing(false);
                  getToiletDetails();
                  fetchPhotos();
                }}
              />
            ) : (
              <ScrollView
                style={modal.content}
                ref={scrollRef}
                persistentScrollbar={true}
              >
                {toiletDetails ? (
                  <View>
                    <View
                      style={{
                        flexDirection: "column",
                        alignContent: "center",
                        alignItems: "center",
                      }}
                    >
                      {/* Direction related */}
                      <View style={modal.directionContainer}>
                        {/* Adresse */}
                        <Text style={modal.adress}>
                          {formattedAddress || toiletDetails.title}
                        </Text>

                        {/* Bouton de navigation - visible pour tout le monde */}
                        <TouchableOpacity>
                          <Icon
                            name="directions"
                            onPress={() => {
                              const [latitude, longitude] =
                                toiletDetails.location.coordinates;
                              handleSetDestination({ latitude, longitude });
                            }}
                            size={44}
                            color="black"
                          />
                        </TouchableOpacity>
                      </View>

                      {/* Admin panel */}
                      {IDUser === toiletDetails.IDUser && (
                        <View style={modal.adminPanel}>
                          {/* Bouton d'édition - visible uniquement pour le créateur */}
                          <TouchableOpacity
                            onPress={() => setIsEditing(true)}
                            style={modal.adminButton}
                          >
                            <Icon name="edit" size={34} color="black" />
                            <Text>Éditer</Text>
                          </TouchableOpacity>

                          {/* Bouton d'ajout de photo - visible uniquement pour le créateur */}
                          <View>
                            <TouchableOpacity
                              onPress={() => setModalAddPhotoVisible(true)}
                              style={modal.adminButton}
                            >
                              <Icon
                                name="add-a-photo"
                                size={34}
                                color="black"
                              />
                              <Text>Ajouter une photo</Text>
                            </TouchableOpacity>
                            <AddPhotoModal
                              visible={modalAddPhotoVisible}
                              onClose={() => {
                                setModalAddPhotoVisible(false);
                                fetchPhotos();
                              }}
                              title={toiletDetails.title}
                              IDToilet={toiletDetails.ID}
                              IDUser={toiletDetails.IDUser}
                            />
                          </View>

                          {/* Bouton de suppression - visible uniquement pour le créateur */}
                          <TouchableOpacity
                            onPress={handleDeleteToilet}
                            style={modal.adminButton}
                          >
                            <Icon name="delete" size={34} color="red" />
                            <Text>Supprimer</Text>
                          </TouchableOpacity>
                        </View>
                      )}
                    </View>

                    <View style={modal.accordionContainer}>
                      <TouchableWithoutFeedback
                        onPress={toggleAccordion}
                        style={{ paddingTop: 25, paddingBottom: 25 }}
                      >
                        <View style={modal.accordionContainerHeader}>
                          <Text style={modal.accordionContainerTitle}>
                            Toilets Infos
                          </Text>
                          <AntDesign
                            name={opened ? "caretup" : "caretdown"}
                            size={16}
                          />
                        </View>
                      </TouchableWithoutFeedback>

                      <Animated.View
                        style={[
                          modal.accordionContent,
                          { height: heightAnimationInterpolation },
                        ]}
                      >
                        <View
                          style={[
                            modal.box,
                            toiletDetails.isUsable
                              ? toiletStatus === "UP"
                                ? modal.boxStatusUP
                                : toiletStatus === "MID"
                                  ? modal.boxStatusMID
                                  : modal.boxStatusDOWN
                              : modal.boxStatusDOWN,
                          ]}
                        >
                          <View
                            style={[
                              modal.textWrapper,
                              {
                                flexDirection: "row",
                                alignItems: "center",
                                gap: 12,
                              },
                            ]}
                          >
                            {toiletStatus === "UP" && toiletDetails.isUsable ? (
                              <FontAwesome5
                                name="check"
                                size={22}
                                color="green"
                              />
                            ) : toiletStatus === "MID" ? (
                              <FontAwesome5
                                name="exclamation-triangle"
                                size={22}
                                color="gold"
                              />
                            ) : (
                              <FontAwesome5
                                name="times"
                                size={22}
                                color="red"
                              />
                            )}

                            <View style={{ flexDirection: "column" }}>
                              <Text style={modal.label}>
                                {toiletStatus === "UP"
                                  ? toiletDetails.isUsable
                                    ? "Fonctionnelles"
                                    : "Hors service"
                                  : toiletStatus === "MID"
                                    ? toiletDetails.isUsable
                                      ? "Fonctionnement partiel"
                                      : "Hors service"
                                    : "Hors service"}
                              </Text>
                              <Text style={modal.value}>
                                {toiletStatus === "UP"
                                  ? toiletDetails.isUsable
                                    ? "Les toilettes sont fonctionnelles"
                                    : "Les toilettes sont hors service"
                                  : toiletStatus === "MID"
                                    ? toiletDetails.isUsable
                                      ? "Des incidents ont été signalés"
                                      : "Les toilettes sont hors service"
                                    : "Les toilettes sont hors service"}
                              </Text>
                            </View>
                            <View style={{ flex: 1 }} />
                            {(IDUser !== toiletDetails.IDUser &&
                              auth.isAuthenticated &&
                              !toiletDetails.incidents.IDUsers.includes(
                                IDUser,
                              )) ||
                            (auth.isAuthenticated &&
                              IDUser !== toiletDetails.IDUser &&
                              toiletDetails.incidents?.ReportCount >= 3 &&
                              !toiletDetails.incidents?.EndIDUsers?.includes(
                                IDUser,
                              )) ? (
                              <TouchableOpacity
                                onPress={() => {
                                  setReportDropDownOpened(
                                    !reportDropDownOpened,
                                  );
                                }}
                              >
                                <FontAwesome5
                                  name={"chevron-down"}
                                  size={16}
                                  color="grey"
                                />
                              </TouchableOpacity>
                            ) : null}
                          </View>
                          {reportDropDownOpened && (
                            <View style={modal.reportButtonContainer}>
                              {IDUser !== toiletDetails.IDUser &&
                                auth.isAuthenticated &&
                                //TODO: verifier les conditions
                                !toiletDetails.incidents.IDUsers.includes(
                                  IDUser,
                                ) && (
                                  <ButtonFunctionComponent
                                    text="Signaler"
                                    color="red"
                                    textColor="white"
                                    functionAction={() => {
                                      setReportModalType("report");
                                      setReportModalVisible(true);
                                    }}
                                  />
                                )}

                              {auth.isAuthenticated &&
                                IDUser !== toiletDetails.IDUser &&
                                toiletDetails.incidents?.ReportCount >= 3 &&
                                !toiletDetails.incidents?.EndIDUsers?.includes(
                                  IDUser,
                                ) && (
                                  <ButtonFunctionComponent
                                    text="Fin d'incident"
                                    color="green"
                                    textColor="white"
                                    functionAction={() => {
                                      setReportModalType("end");
                                      setReportModalVisible(true);
                                    }}
                                  />
                                )}
                            </View>
                          )}
                        </View>

                        <View style={modal.box}>
                          <View
                            style={[
                              modal.textWrapper,
                              {
                                flexDirection: "row",
                                alignItems: "center",
                                gap: 12,
                              },
                            ]}
                          >
                            <FontAwesome5
                              name="accessible-icon"
                              size={22}
                              color="black"
                            />
                            <View style={{ flexDirection: "column" }}>
                              <Text style={modal.label}>Accès handicapé</Text>
                              <Text style={modal.value}>
                                Accès handicapé{" "}
                                {toiletDetails.isHandicap
                                  ? "prévu"
                                  : "non-prévu"}
                              </Text>
                            </View>
                          </View>
                        </View>

                        <View style={modal.box}>
                          <View
                            style={[
                              modal.textWrapper,
                              {
                                flexDirection: "row",
                                alignItems: "center",
                                gap: 12,
                              },
                            ]}
                          >
                            <FontAwesome5
                              name="users"
                              size={22}
                              color="black"
                            />
                            <View style={{ flexDirection: "column" }}>
                              <Text style={modal.label}>
                                {toiletDetails.isPublic
                                  ? "Publiques"
                                  : "Privées"}
                              </Text>
                              <Text style={modal.value}>
                                {toiletDetails.isPublic
                                  ? "Les toilettes sont publiques"
                                  : "Les toilettes sont privées"}
                              </Text>
                            </View>
                          </View>
                        </View>

                        <View style={modal.box}>
                          <View
                            style={[
                              modal.textWrapper,
                              {
                                flexDirection: "row",
                                alignItems: "center",
                                gap: 12,
                              },
                            ]}
                          >
                            <FontAwesome5
                              name="coins"
                              size={22}
                              color="black"
                            />
                            <View style={{ flexDirection: "column" }}>
                              <Text style={modal.label}>
                                {toiletDetails.isFree
                                  ? "Gratuites"
                                  : "Payantes"}
                              </Text>
                              <Text style={modal.value}>
                                {toiletDetails.isFree ||
                                toiletDetails.price === 0
                                  ? "Les toilettes sont gratuites"
                                  : `Prix : ${toiletDetails.price}€`}
                              </Text>
                            </View>
                          </View>
                        </View>

                        <View style={modal.box}>
                          <View
                            style={[
                              modal.textWrapper,
                              {
                                flexDirection: "row",
                                alignItems: "center",
                                gap: 12,
                              },
                            ]}
                          >
                            <FontAwesome5 name="tint" size={22} color="black" />
                            <View style={{ flexDirection: "column" }}>
                              <Text style={modal.label}>
                                Eau {toiletDetails.isDry ? "" : "non-"}potable
                              </Text>
                              <Text style={modal.value}>
                                {toiletDetails.isDry ? "Accès" : "Pas d'accès"}{" "}
                                à l'eau potable
                              </Text>
                            </View>
                          </View>
                        </View>

                        <View style={modal.box}>
                          <View
                            style={[
                              modal.textWrapper,
                              {
                                flexDirection: "row",
                                alignItems: "center",
                                gap: 12,
                              },
                            ]}
                          >
                            <FontAwesome5 name="baby" size={22} color="black" />
                            <View style={{ flexDirection: "column" }}>
                              <Text style={modal.label}>Table à langer</Text>
                              <Text style={modal.value}>
                                {toiletDetails.babyCabin
                                  ? "Prévue"
                                  : "Non-prévue"}
                              </Text>
                            </View>
                          </View>
                        </View>
                      </Animated.View>
                    </View>

                    {/* Ligne séparatrice */}
                    <View
                      style={{
                        borderBottomColor: "#E0E0E0",
                        borderBottomWidth: 1,
                        marginVertical: 20,
                      }}
                    />

                    {/* Photos Accordion */}
                    <View style={modal.accordionContainer}>
                      <TouchableWithoutFeedback
                        onPress={togglePhotosAccordion}
                        style={{ paddingTop: 25, paddingBottom: 25 }}
                      >
                        <View style={modal.accordionContainerHeader}>
                          <Text style={modal.accordionContainerTitle}>
                            Photos
                          </Text>
                          <AntDesign
                            name={photosOpened ? "caretup" : "caretdown"}
                            size={16}
                          />
                        </View>
                      </TouchableWithoutFeedback>

                      <Animated.View
                        style={[
                          modal.accordionContent,
                          {
                            height: photosHeightAnimationInterpolation,
                            overflow: "hidden",
                          },
                        ]}
                      >
                        <PhotoCarousel photos={photos} />
                      </Animated.View>
                    </View>

                    {/* Ligne séparatrice */}
                    <View
                      style={{
                        borderBottomColor: "#E0E0E0",
                        borderBottomWidth: 1,
                        marginVertical: 20,
                      }}
                    />

                    {/* Section de notation et de commentaires */}
                    {/* Rating System Accordion */}
                    <View style={modal.accordionContainer}>
                      <TouchableWithoutFeedback
                        onPress={toggleRatingAccordion}
                        style={{ paddingTop: 25, paddingBottom: 25 }}
                      >
                        <View style={modal.accordionContainerHeader}>
                          <Text style={modal.accordionContainerTitle}>
                            Noter les toilettes
                          </Text>
                          <AntDesign
                            name={ratingOpened ? "caretup" : "caretdown"}
                            size={16}
                          />
                        </View>
                      </TouchableWithoutFeedback>

                      <Animated.View
                        style={[
                          modal.accordionContent,
                          {
                            height: ratingHeightAnimationInterpolation,
                            overflow: "hidden",
                          },
                        ]}
                      >
                        <View style={modal.noteWrapper}>
                          {(() => {
                            const IconComponent =
                              rateIcon[
                                Math.min(
                                  5,
                                  Math.max(
                                    1,
                                    Math.round(toiletDetails.moyenne ?? 1),
                                  ),
                                ) as keyof typeof rateIcon
                              ];
                            return <IconComponent width={100} height={100} />;
                          })()}
                          <Text style={modal.averageText}>
                            Note moyenne :{" "}
                            {toiletDetails.moyenne !== null &&
                            toiletDetails.moyenne !== undefined
                              ? toiletDetails.moyenne
                              : "N/A"}
                          </Text>
                        </View>
                        <View style={modal.noteIcons}>
                          {[1, 2, 3, 4, 5].map((rate) => {
                            const IconComponent =
                              rateIcon[rate as keyof typeof rateIcon];
                            return (
                              <TouchableOpacity
                                key={rate}
                                onPress={() => handleRatePress(rate)}
                                style={[
                                  modal.icons,
                                  selectedRate === rate && modal.selectedIcon,
                                ]}
                              >
                                <IconComponent width={45} height={45} />
                              </TouchableOpacity>
                            );
                          })}
                        </View>
                        {selectedRate !== previousRate && (
                          <View style={modal.confirmButtonContainer}>
                            <ButtonFunctionComponent
                              text="Confirmer"
                              color="blue"
                              textColor="white"
                              functionAction={() => {
                                handleConfirmRate();
                                Alert.alert(
                                  "Merci pour votre note !",
                                  "Votre note a été enregistrée.",
                                );
                                setPreviousRate(selectedRate);
                                setTimeout(() => {
                                  getToiletDetails();
                                }, 1200);
                              }}
                            />
                          </View>
                        )}
                      </Animated.View>
                    </View>
                    {/* Ligne séparatrice */}
                    <View
                      style={{
                        borderBottomColor: "#E0E0E0",
                        borderBottomWidth: 1,
                        marginVertical: 20,
                      }}
                    />
                    {/* Section de notation et de commentaires */}
                    {/* Comments Accordion */}
                    <View style={modal.accordionContainer}>
                      <TouchableWithoutFeedback
                        onPress={toggleCommentsAccordion}
                        style={{ paddingTop: 25, paddingBottom: 25 }}
                      >
                        <View style={modal.accordionContainerHeader}>
                          <Text style={modal.accordionContainerTitle}>
                            Commentaires
                          </Text>
                          <AntDesign
                            name={commentsOpened ? "caretup" : "caretdown"}
                            size={16}
                          />
                        </View>
                      </TouchableWithoutFeedback>

                      <Animated.View
                        style={[
                          modal.accordionContent,
                          {
                            maxHeight: commentsHeightAnimationInterpolation,
                          },
                        ]}
                      >
                        <View style={modal.commentSection}>
                          {auth.isAuthenticated ? (
                            <CommentForm
                              IDToilet={toiletId}
                              fetchComments={fetchComments}
                            />
                          ) : (
                            <Text style={{ marginBottom: 10 }}>
                              Connectez-vous pour laisser un commentaire !
                            </Text>
                          )}
                          {comments.filter((comment) => comment.content)
                            .length > 0 ? (
                            comments
                              .filter((comment) => comment.content)
                              .map((comment, index) => (
                                <CommentTemplate
                                  key={comment.commentID}
                                  index={index}
                                  comment={comment}
                                  IDUser={IDUser}
                                  username={username}
                                  handleCommentVote={handleCommentVote}
                                  handleReportComment={handleReportComment}
                                  fetchComments={fetchComments}
                                />
                              ))
                          ) : (
                            <Text>Aucun commentaire pour le moment.</Text>
                          )}
                        </View>
                      </Animated.View>
                    </View>
                  </View>
                ) : (
                  <Text>Chargement des données...</Text>
                )}
              </ScrollView>
            )}
          </View>
        </View>
        <ReportModal
          visible={reportModalVisible}
          onClose={() => {
            setReportModalVisible(false);
            getToiletDetails();
          }}
          toiletId={toiletId}
          type={reportModalType}
          onReportSubmitted={getToiletDetails}
        />
      </SafeAreaView>
    </Modal>
  );
};

const modal = StyleSheet.create({
  directionContainer: {
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "space-between",
    width: "100%",
    marginBottom: 10,
  },
  safeArea: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  box: {
    backgroundColor: "#f2f2f2",
    padding: 8,
    borderRadius: 8,
    marginBottom: 14,
  },
  boxStatusUP: {
    backgroundColor: "#b5e48c",
  },
  boxStatusMID: {
    backgroundColor: "#ee964b",
  },
  boxStatusDOWN: {
    backgroundColor: "#F07C7C",
  },
  textWrapper: {
    flexDirection: "column",
  },
  label: {
    fontWeight: "bold",
    fontSize: 16,
    color: "#333",
    marginBottom: 0,
  },
  value: {
    fontSize: 14,
    color: "#666",
  },
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 20,
    borderBottomWidth: 1,
    borderColor: "#E0E0E0",
  },
  title: {
    fontSize: 24,
    color: "black",
    fontWeight: "bold",
  },
  adress: {
    fontSize: 16,
    color: "gray",
    marginBottom: 10,
  },
  content: {
    flex: 1,
    paddingTop: 10,
    paddingRight: 20,
    paddingBottom: 20,
    paddingLeft: 20,
  },
  // ---------- Switch Grid ----------
  containerSwitch: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: 20,
  },
  adminPanel: {
    backgroundColor: "#f2f2f2",
    borderRadius: 8,
    padding: 20,
    display: "flex",
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 10,
    marginBottom: 20,
  },
  adminButton: {
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
  },
  reportButtonContainer: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 10,
    gap: 10,
  },
  commentSection: {
    display: "flex",
    flexDirection: "column",
    marginTop: 0,
    marginBottom: 30,
    gap: 10,
  },
  // ---------- Note Styles ----------
  noteWrapper: {
    width: "100%",
    height: 200,
    borderRadius: 10,
    backgroundColor: "#D7E3FF",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
  },
  noteIcons: {
    display: "flex",
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 20,
    marginBottom: 20,
  },
  average: {
    width: 100,
    height: 100,
  },
  averageText: {
    fontSize: 16,
    color: "#333",
    marginTop: 10,
    fontWeight: "bold",
    alignSelf: "center",
  },
  icons: {
    width: 45,
    height: 45,
  },
  selectedIcon: {
    borderWidth: 4,
    borderColor: "#2b48ba",
    borderRadius: 22.5,
    position: "relative",
    overflow: "hidden",
    justifyContent: "center",
    alignItems: "center",
  },
  confirmButtonContainer: {
    alignItems: "center",
  },
  accordionContainer: {
    margin: 10,
    // padding: 15 ,
    backgroundColor: "white",
    borderRadius: 8,
    flex: 1,
  },
  accordionContainerHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  accordionContainerTitle: {
    fontSize: 18,
    fontWeight: "bold",
  },
  accordionContent: {
    overflow: "hidden",
    marginTop: 10,
  },
});

export default DetailsToiletModal;
