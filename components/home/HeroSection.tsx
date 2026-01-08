import { View, Text, Image } from 'react-native';
import { SearchBar } from './SearchBar';

export const HeroSection = () => {
  return (
    <View className="px-5 pt-6 pb-4 bg-white mb-2">
      <Text className="text-3xl font-bold text-gray-900">Nomdado</Text>
      <Text className="text-base text-gray-500 mt-1 mb-4">
        Khám phá Việt Nam theo cách của bạn
      </Text>

      <View className="h-48 w-full rounded-2xl overflow-hidden shadow-sm elevation-5 relative bg-gray-100">
        <Image
          source={{
            uri: 'https://i.pinimg.com/736x/60/a9/c5/60a9c584e4237b8871abd4cdc9d98ab4.jpg',
          }}
          className="w-full h-full"
          resizeMode="cover"
        />
        <View className="absolute inset-0 bg-black/20" />
      </View>
      <SearchBar />
    </View>
  );
};
