import React from 'react';
import { View, Text, Image } from 'react-native';

import { FeatureCard } from './FeatureCard';

interface ImageCardProps {
  src: any;
  alt?: string;
  height?: number;
  className?: string;
}

const ImageCard = ({ src, height = 300, className }: ImageCardProps) => {
  return (
    <View
      className={`w-full rounded-3xl overflow-hidden shadow-sm elevation-3 bg-gray-100 mb-6 ${className}`}
      style={{ height: height }}
    >
      <Image
        source={typeof src === 'string' ? { uri: src } : src}
        className="w-full h-full"
        resizeMode="cover"
      />
    </View>
  );
};

interface ExploreSectionProps {
  exploreInfo: {
    title: string;
    description: string;
    icon: React.ReactNode;
  }[];
}

export const ExploreSection = ({ exploreInfo }: ExploreSectionProps) => {
  return (
    <View className="bg-white py-10 px-5 flex-col items-center">
      <View className="items-center mb-10 relative w-full">
        <View className="absolute -top-6 w-full items-center justify-center opacity-5">
          <Text className="text-[70px] font-extrabold text-black uppercase tracking-widest text-center">
            ĐỊA ĐIỂM
          </Text>
        </View>

        <View className="z-10 items-center px-2">
          <Text className="text-3xl font-bold text-center text-gray-900 leading-9 mb-4">
            Khám phá những nơi bạn chưa từng đến
          </Text>

          <Text className="text-base text-center text-gray-500 leading-6">
            Hãy để chúng tôi dẫn bạn đến những điểm đến tuyệt vời mà bạn chưa
            từng khám phá trước đây, mở rộng chân trời và tầm nhìn của bạn.
          </Text>
        </View>
      </View>

      <View className="w-full flex-col">
        <View className="mb-2">
          {exploreInfo.slice(0, 2).map((info, index) => (
            <FeatureCard key={`group1-${index}`} {...info} />
          ))}
        </View>

        <ImageCard
          src={{
            uri: 'https://i.pinimg.com/736x/26/63/6c/26636c160f844f0cad0c52582b862e37.jpg',
          }}
          height={220}
        />

        <ImageCard
          src={{
            uri: 'https://i.pinimg.com/1200x/40/ec/50/40ec50b9d6a2b46ee8af0ecee84e74d9.jpg',
          }}
          height={220}
        />

        <ImageCard
          src={{
            uri: 'https://premier-village-danang.com/wp-content/uploads/sites/48/2024/08/Le%CC%82%CC%83-ho%CC%A3%CC%82i-pha%CC%81o-hoa-Quo%CC%82%CC%81c-te%CC%82%CC%81-%C4%90a%CC%80-Na%CC%86%CC%83ng-DIFF.png',
          }}
          height={220}
        />

        <View className="mt-2">
          {exploreInfo.slice(2, 4).map((info, index) => (
            <FeatureCard key={`group2-${index}`} {...info} />
          ))}
        </View>
      </View>
    </View>
  );
};
