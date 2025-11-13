import { View, Text, ScrollView, Image } from "react-native";

type Props = {
  photos: {
    data: string;
    mimeType: string;
    username: string;
  }[];
};

const PhotoCarousel = ({ photos }: Props) => (
  <View>
    {photos.length > 0 ? (
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        {photos.map((photo, index) => (
          <View key={index} style={{ marginRight: 10 }}>
            <Image
              source={{ uri: `data:${photo.mimeType};base64,${photo.data}` }}
              style={{ width: 270, height: 300, borderRadius: 10 }}
            />
          </View>
        ))}
      </ScrollView>
    ) : (
      <Text>Aucune photo pour l’instant.</Text>
    )}
  </View>
);

export default PhotoCarousel;
