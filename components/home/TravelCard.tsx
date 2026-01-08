import { View, Text, Image, TouchableOpacity } from 'react-native';
import { Ionicons } from '@react-native-vector-icons/ionicons';

interface TravelCardProps {
  id?: string;
  image: string;
  name: string;
  location: string;
  rating: number;
  description: string;
  duration?: string;
  details?: string[];
  price?: number;
  buttonText?: string;
  className?: string;
  onPress?: () => void;
}

export const TravelCard = ({
  image,
  name,
  location,
  rating,
  description,
  id,
  className = '',
  buttonText = 'Khám phá ngay',
  onPress,
}: TravelCardProps) => {
  return (
    <View
      className={`bg-white rounded-[24px] overflow-hidden shadow-sm elevation-4 border border-gray-100 mb-4 ${className}`}
    >
      <View className="relative h-60 w-full">
        <Image
          source={{ uri: image }}
          alt={name}
          className="w-full h-full"
          resizeMode="cover"
        />

        <View className="absolute bottom-4 left-0 bg-black/40 border-r border-t border-b border-white/30 px-4 py-1.5 rounded-r-full">
          <Text className="text-white text-sm font-medium">{location}</Text>
        </View>
      </View>

      <View className="p-5 flex-col gap-4">
        <View className="min-h-[145px]">
          <View className="flex-row items-start justify-between mb-2 gap-2">
            <Text
              className="text-lg font-bold text-gray-900 flex-1"
              numberOfLines={2}
            >
              {name}
            </Text>

            <View className="flex-row items-center gap-1 mt-1 bg-yellow-50 px-1.5 py-0.5 rounded">
              <Ionicons name="star" size={14} color="#EAB308" />
              <Text className="text-sm font-bold text-gray-700">{rating}</Text>
            </View>
          </View>

          <Text className="text-gray-500 text-sm leading-5" numberOfLines={4}>
            {description}
          </Text>
        </View>

        <View className="flex-row justify-end w-full items-center mt-2">
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={onPress}
            className="bg-gray-900 rounded-full px-6 py-3 shadow-md active:bg-gray-800"
          >
            <Text className="text-white text-sm font-bold">{buttonText}</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};
