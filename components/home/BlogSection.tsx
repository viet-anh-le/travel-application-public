import { useEffect, useState } from 'react';
import { View, Text } from 'react-native';
import placeService from '../../services/place.service';
import { PlaceResponse } from '../../types/place.type';

import { DestinationCard } from './DestinationCard';
import { DestinationCardSkeleton } from './DestinationCardSkeleton';

export const BlogSection = ({ navigation }: { navigation: any }) => {
  const [places, setPlaces] = useState<PlaceResponse[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  useEffect(() => {
    const fetchPlaces = async () => {
      try {
        setIsLoading(true);
        const response = await placeService.getPlaces({
          limit: 3,
          page: 1,
        });
        if (response.data && response.data.docs) {
          setPlaces(response.data.docs);
        }
      } catch (error) {
        console.error('Lỗi khi lấy danh sách địa điểm:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchPlaces();
  }, []);

  return (
    <View className="bg-white py-10 px-5 flex-col">
      <View className="items-center mb-10 relative">
        <View className="absolute -top-6 w-full items-center justify-center opacity-5">
          <Text className="text-[70px] font-extrabold text-black uppercase tracking-widest text-center leading-tight">
            ĐIỂM ĐẾN
          </Text>
        </View>

        <View className="z-10 items-center">
          <Text className="text-3xl font-bold text-center text-gray-900 leading-9 mb-4 px-2">
            Khám phá các điểm đến hàng đầu Việt Nam
          </Text>

          <Text className="text-base text-center text-gray-500 px-2 leading-6">
            Những trải nghiệm du lịch được chọn lọc kỹ lưỡng đến những địa điểm
            mang tính biểu tượng, ngoạn mục và thú vị nhất.
          </Text>
        </View>
      </View>

      <View className="flex-col gap-6 w-full">
        {isLoading ? (
          <>
            <DestinationCardSkeleton />
            <DestinationCardSkeleton />
          </>
        ) : (
          places.map((item, index) => {
            const isFeatured = index % 3 === 0;

            return (
              <DestinationCard
                key={item.id || index}
                index={index}
                isNotEqualHeight={isFeatured}
                {...item}
                onPressBtn={() => {
                  navigation.navigate('PlaceDetail', {
                    placeId: item.id,
                  });
                  console.log('Xem chi tiết:', item.name);
                }}
              />
            );
          })
        )}
      </View>
    </View>
  );
};
