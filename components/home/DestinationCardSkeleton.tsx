import { View } from 'react-native';

export const DestinationCardSkeleton = () => {
  return (
    <View className="w-full h-[380px] rounded-[32px] bg-gray-200 mb-4 animate-pulse overflow-hidden p-5 justify-end">
      <View className="h-6 w-3/4 bg-gray-300 rounded mb-2" />
      <View className="h-4 w-full bg-gray-300 rounded mb-1" />
      <View className="h-4 w-2/3 bg-gray-300 rounded" />
    </View>
  );
};
