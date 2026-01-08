import { View, Text, Image } from 'react-native';

export const TripSection = () => {
  return (
    <View className="py-10 bg-white flex-col">
      <View className="items-center mb-8 px-5 relative">
        <View className="absolute -top-4 w-full items-center justify-center opacity-5">
          <Text className="text-[60px] font-extrabold text-black uppercase tracking-widest text-center">
            CHUYẾN ĐI
          </Text>
        </View>

        <Text className="text-3xl font-bold text-center text-gray-900 mb-2 mt-4">
          Thiết kế chuyến đi dành riêng cho bạn
        </Text>
        <Text className="text-sm text-center text-gray-500 px-4 leading-5">
          Để chúng tôi giúp bạn tạo ra những kỷ niệm đáng nhớ với các chuyến đi
          được thiết kế riêng phù hợp với sở thích và ngân sách.
        </Text>
      </View>

      <View className="w-full px-4 mt-8">
        <View className="w-full rounded-[32px] overflow-hidden shadow-lg bg-white elevation-5">
          <Image
            source={{
              uri: 'https://i.pinimg.com/736x/1a/59/68/1a596832faa04f7599b360a2d68058a8.jpg',
            }}
            className="w-full h-80"
            resizeMode="cover"
          />
        </View>
      </View>
    </View>
  );
};
