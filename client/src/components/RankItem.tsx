import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { router } from "expo-router";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import StarRating from "react-native-star-rating-widget";

export type ItemProps = {
  index: number;
  toiletId: string;
  name: string;
  address: string;
  moyenne: number;
  distance: number;
  latitude: number;
  longitude: number;
};

const RankItem = (toiletInfo: ItemProps) => {
  const roundToHalfStar = (value: number) => {
    return Math.round(value * 2) / 2;
  };

  const handleNavigateToMap = () => {
    const navigationParams = {
      pathname: "/(tabs)" as const,
      params: {
        showDetails: "true",
        toiletId: toiletInfo.toiletId,
        latitude: toiletInfo.latitude.toString(),
        longitude: toiletInfo.longitude.toString(),
      },
    };

    router.push(navigationParams);
  };

  return (
    <View style={styles.detailItem}>
      <View style={styles.infoContainer}>
        <Text style={styles.indexText}>{toiletInfo.index + 1}</Text>

        <View style={styles.textContainer}>
          <Text style={styles.titleText}>{toiletInfo.name}</Text>
          <ScrollView
            horizontal={true}
            showsHorizontalScrollIndicator={false}
            style={styles.addressScrollView}
          >
            <Text style={styles.addressText}>{toiletInfo.address}</Text>
          </ScrollView>

          <View style={styles.ratingContainer}>
            {toiletInfo.moyenne > 0 ? (
              <>
                <StarRating
                  rating={roundToHalfStar(toiletInfo.moyenne)}
                  onChange={() => {}}
                  starSize={16}
                  enableHalfStar={true}
                  starStyle={{ marginHorizontal: 1 }}
                />
                <Text style={styles.ratingText}>
                  ({toiletInfo.moyenne.toFixed(1)})
                </Text>
              </>
            ) : (
              <Text style={styles.noRatingText}>Pas de note</Text>
            )}
          </View>
        </View>

        <View style={styles.actionContainer}>
          <Text style={styles.distanceText}>{toiletInfo.distance}m</Text>
          <TouchableOpacity onPress={handleNavigateToMap}>
            <MaterialIcons name="directions" size={24} color="black" />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  detailItem: {
    backgroundColor: "#fff",
    shadowColor: "#000",
    borderWidth: 1,
    borderColor: "black",
    padding: 10,
  },
  infoContainer: {
    paddingHorizontal: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  indexText: {
    fontWeight: "bold",
    fontSize: 20,
    width: 35,
    textAlign: "center",
    color: "#333",
  },
  textContainer: {
    flex: 1,
    marginHorizontal: 15,
    justifyContent: "center",
  },
  titleText: {
    fontWeight: "bold",
    fontSize: 17,
    marginBottom: 8,
    color: "#333",
  },
  addressScrollView: {
    maxHeight: 20,
    marginBottom: 8,
  },
  addressText: {
    fontSize: 14,
    color: "#666",
    paddingRight: 20,
  },
  ratingContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 4,
  },
  ratingText: {
    fontSize: 14,
    fontWeight: "bold",
    marginLeft: 8,
    color: "#333",
  },
  noRatingText: {
    color: "red",
    fontSize: 14,
  },
  actionContainer: {
    alignItems: "center",
    justifyContent: "center",
    width: 60,
  },
  distanceText: {
    fontSize: 12,
    color: "#666",
    marginBottom: 8,
    textAlign: "center",
  },
});

export default RankItem;
