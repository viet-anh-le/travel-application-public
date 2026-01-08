import React from 'react';
import { View, Text } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';

interface FeatureCardProps {
  title: string;
  description: string;
  icon: React.ReactNode;
}

export const FeatureCard = ({ title, description, icon }: FeatureCardProps) => {
  return (
    <View className="flex-col items-start bg-blue-50 rounded-3xl p-6 shadow-sm elevation-2 mb-4 w-full">
      <View className="w-12 h-12 rounded-full overflow-hidden mb-4">
        <LinearGradient
          colors={['#93C5FD', '#3B82F6']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          className="w-full h-full justify-center items-center"
        >
          <View>{icon}</View>
        </LinearGradient>
      </View>

      <View className="w-full">
        <Text className="text-lg font-semibold text-gray-900 mb-1">
          {title}
        </Text>

        <Text
          className="text-sm text-gray-600 leading-5"
          numberOfLines={2}
          ellipsizeMode="tail"
        >
          {description}
        </Text>
      </View>
    </View>
  );
};
