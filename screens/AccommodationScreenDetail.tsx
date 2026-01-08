import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  Image,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  StatusBar,
  Dimensions,
  Linking,
  Platform,
} from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { Ionicons } from '@react-native-vector-icons/ionicons';

import accommodationService from '../services/accommodation.service';
import { AccommodationResponse } from '../types/accommodation.type';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

type ParamList = {
  Detail: { accommodationId: string };
};

export default function AccommodationDetailScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<RouteProp<ParamList, 'Detail'>>();
  const { accommodationId } = route.params;

  const [accommodation, setAccommodation] =
    useState<AccommodationResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeSlide, setActiveSlide] = useState(0);

  useEffect(() => {
    const fetchDetail = async () => {
      try {
        setLoading(true);
        const res = await accommodationService.getAccommodationById(
          accommodationId,
        );
        if (res.data) {
          setAccommodation(res.data);
        }
      } catch (error) {
        console.error('Lỗi tải chi tiết khách sạn:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchDetail();
  }, [accommodationId]);

  //   const handlePlanTrip = () => {
  //     if (!accommodation) return;
  //     const prompt = `Tôi muốn đặt phòng tại ${accommodation.name} (${accommodation.address}) trong chuyến đi sắp tới.`;
  //     navigation.navigate('ChatScreen', { initialMessage: prompt });
  //   };

  const handleOpenMap = () => {
    if (!accommodation?.address) return;

    const address = encodeURIComponent(accommodation.address);

    // Logic: Mở Apple Maps trên iOS, Google Maps trên Android
    const url = Platform.select({
      ios: `maps:0,0?q=${address}`,
      android: `geo:0,0?q=${address}`,
    });

    Linking.openURL(
      url || `https://www.google.com/maps/search/?api=1&query=${address}`,
    );
  };

  // Helper render sao đánh giá
  const renderRating = (rating: number) => {
    if (!rating || rating === 0) {
      return (
        <Text className="text-gray-500 text-sm ml-1">Chưa có đánh giá</Text>
      );
    }
    return (
      <View className="flex-row items-center bg-teal-100 px-2 py-0.5 rounded-md">
        <Ionicons name="star" size={14} color="#0D9488" />
        <Text className="text-teal-800 font-bold ml-1">{rating}</Text>
      </View>
    );
  };

  if (loading) {
    return (
      <View className="flex-1 bg-white justify-center items-center">
        <ActivityIndicator size="large" color="#0D9488" />
      </View>
    );
  }

  if (!accommodation) return null;

  return (
    <View className="flex-1 bg-white">
      <StatusBar barStyle="light-content" />

      <ScrollView
        className="flex-1 bg-gray-50"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 100 }}
      >
        <View className="relative h-80">
          <ScrollView
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onScroll={e => {
              const slide = Math.ceil(
                e.nativeEvent.contentOffset.x / SCREEN_WIDTH,
              );
              if (slide !== activeSlide) setActiveSlide(slide);
            }}
            scrollEventThrottle={16}
          >
            {accommodation.image_urls && accommodation.image_urls.length > 0 ? (
              accommodation.image_urls.map((url, index) => (
                <Image
                  key={index}
                  source={{ uri: url }}
                  style={{ width: SCREEN_WIDTH, height: 320 }}
                  resizeMode="cover"
                />
              ))
            ) : (
              <Image
                source={{ uri: 'https://via.placeholder.com/400' }}
                style={{ width: SCREEN_WIDTH, height: 320 }}
                resizeMode="cover"
              />
            )}
          </ScrollView>

          <View className="absolute top-12 left-0 right-0 px-4 flex-row justify-between">
            <TouchableOpacity
              onPress={() => navigation.goBack()}
              className="bg-black/30 backdrop-blur-md p-2 rounded-full"
            >
              <Ionicons name="arrow-back" size={24} color="white" />
            </TouchableOpacity>

            <TouchableOpacity className="bg-black/30 backdrop-blur-md p-2 rounded-full">
              <Ionicons name="heart-outline" size={24} color="white" />
            </TouchableOpacity>
          </View>

          <View className="absolute bottom-4 left-0 right-0 flex-row justify-center gap-2">
            {accommodation.image_urls?.map((_, i) => (
              <View
                key={i}
                className={`h-2 rounded-full ${
                  i === activeSlide ? 'bg-teal-500 w-6' : 'bg-white/50 w-2'
                }`}
              />
            ))}
          </View>
        </View>

        <View className="px-5 py-6 -mt-6 bg-white rounded-t-3xl min-h-screen">
          <View className="flex-row justify-between items-start mb-2">
            <View className="flex-1 mr-2">
              <Text className="text-2xl font-bold text-gray-900 leading-8">
                {accommodation.name}
              </Text>
            </View>
            <View className="bg-gray-100 px-3 py-1 rounded-lg">
              <Text className="text-gray-500 text-xs font-bold uppercase">
                {accommodation.type}
              </Text>
            </View>
          </View>

          <View className="mb-6">
            <View className="flex-row items-center mb-2">
              <Ionicons name="location" size={18} color="#0D9488" />
              <Text
                className="text-gray-600 ml-1 text-sm flex-1"
                numberOfLines={2}
              >
                {accommodation.address}
              </Text>
            </View>
            <View className="flex-row items-center">
              {renderRating(accommodation.ratings)}
              {accommodation.ratings > 0 && (
                <Text className="text-gray-400 text-xs ml-2 underline">
                  Xem đánh giá
                </Text>
              )}
            </View>
          </View>

          <View className="h-[1px] bg-gray-100 w-full mb-6" />

          <View className="bg-teal-50 p-4 rounded-2xl border border-teal-100 mb-6 flex-row items-center justify-between">
            <View className="flex-1">
              <Text className="text-teal-800 text-xs font-bold uppercase mb-1">
                Mức giá tham khảo
              </Text>
              <Text className="text-gray-900 text-lg font-bold flex-wrap">
                {accommodation.price_range}
              </Text>
            </View>
            <View className="bg-white p-2 rounded-full">
              <Ionicons name="pricetag" size={24} color="#0D9488" />
            </View>
          </View>

          <View className="mb-6">
            <Text className="text-lg font-bold text-gray-900 mb-3">
              Giới thiệu
            </Text>
            <Text className="text-gray-600 leading-6 text-base text-justify">
              {accommodation.description}
            </Text>
          </View>

          <View className="mb-8">
            <Text className="text-lg font-bold text-gray-900 mb-3">Vị trí</Text>

            <TouchableOpacity
              onPress={handleOpenMap}
              className="h-48 rounded-2xl overflow-hidden relative shadow-sm border border-gray-200"
            >
              <Image
                source={{
                  uri: '',
                }}
                className="w-full h-full opacity-80"
                resizeMode="cover"
              />

              <View className="absolute inset-0 bg-teal-900/10 items-center justify-center">
                <View className="w-16 h-16 bg-teal-500/20 rounded-full items-center justify-center animate-pulse">
                  <View className="w-10 h-10 bg-teal-500 rounded-full items-center justify-center shadow-lg border-2 border-white">
                    <Ionicons name="location" size={20} color="white" />
                  </View>
                </View>
              </View>

              <View className="absolute bottom-3 left-3 right-3 bg-white p-3 rounded-xl shadow-md flex-row items-center justify-between">
                <View className="flex-1 mr-2">
                  <Text className="text-xs text-gray-400 font-bold uppercase">
                    Địa chỉ
                  </Text>
                  <Text
                    className="text-gray-800 text-sm font-medium mt-0.5"
                    numberOfLines={1}
                  >
                    {accommodation.address}
                  </Text>
                </View>
                <View className="bg-teal-50 p-2 rounded-lg">
                  <Ionicons name="navigate" size={18} color="#0D9488" />
                </View>
              </View>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

      <View className="absolute bottom-0 w-full bg-white border-t border-gray-100 px-5 py-4 pb-8 shadow-2xl flex-row items-center justify-between">
        <View>
          <Text className="text-gray-400 text-xs">Giá bắt đầu từ</Text>
          <Text className="text-teal-700 font-bold text-lg">
            {accommodation.price_range.split('–')[0].trim()}
          </Text>
        </View>

        <TouchableOpacity className="bg-teal-600 px-6 py-3.5 rounded-xl shadow-lg shadow-teal-200 flex-row items-center">
          <Text className="text-white font-bold text-base mr-2">
            Kiểm tra phòng
          </Text>
          <Ionicons name="arrow-forward" size={20} color="white" />
        </TouchableOpacity>
      </View>
    </View>
  );
}
