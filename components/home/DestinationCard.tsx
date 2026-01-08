import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import LinearGradient from 'react-native-linear-gradient';

const slugify = (str: string) =>
  str
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');

interface DestinationCardProps {
  id: string;
  name: string;
  description: string;
  image_urls: string[];
  isNotEqualHeight?: boolean;
  index: number;
  onPressBtn?: () => void;
}

export const DestinationCard = ({
  id,
  name,
  description,
  image_urls,
  isNotEqualHeight,
  index,
  onPressBtn,
}: DestinationCardProps) => {
  let heightClass = 'h-[380px]';
  if (isNotEqualHeight) {
    heightClass = index === 0 ? 'h-[480px]' : 'h-[280px]';
  }

  const handlePress = () => {
    const slug = slugify(name);
    console.log(`Navigating to: /blog/${slug}?id=${id}`);
    onPressBtn?.();
  };

  return (
    <View
      className={`relative w-full ${heightClass} rounded-[32px] overflow-hidden bg-gray-100 mb-4 shadow-sm elevation-2`}
    >
      <Image
        source={{ uri: image_urls[0] }}
        className="absolute w-full h-full"
        resizeMode="cover"
      />
      <LinearGradient
        colors={['transparent', 'rgba(0,0,0,0.3)', 'rgba(0,0,0,0.8)']}
        style={StyleSheet.absoluteFill}
      />

      <TouchableOpacity
        onPress={handlePress}
        activeOpacity={0.8}
        className="absolute top-4 right-4 z-20 bg-white w-12 h-12 rounded-full justify-center items-center shadow-md elevation-3"
      >
        <Ionicons
          name="arrow-up"
          size={24}
          color="black"
          style={{ transform: [{ rotate: '45deg' }] }}
        />
      </TouchableOpacity>

      <View className="absolute bottom-0 p-5 w-full">
        <Text className="text-white text-xl font-bold mb-2 shadow-sm">
          {name}
        </Text>
        <Text
          className="text-gray-200 text-sm leading-5"
          numberOfLines={2}
          ellipsizeMode="tail"
        >
          {description}
        </Text>
      </View>
    </View>
  );
};
