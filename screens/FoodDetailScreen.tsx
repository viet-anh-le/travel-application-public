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
  Share,
} from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { Ionicons } from '@react-native-vector-icons/ionicons';

import foodService from '../services/food.service';
import { FoodResponse } from '../types/food.type';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

type ParamList = {
  Detail: { foodId: string };
};

export default function FoodDetailScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<RouteProp<ParamList, 'Detail'>>();
  const { foodId } = route.params;

  const [food, setFood] = useState<FoodResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeSlide, setActiveSlide] = useState(0);

  useEffect(() => {
    const fetchDetail = async () => {
      try {
        setLoading(true);
        const res = await foodService.getFoodById(foodId);
        if (res.data) {
          setFood(res.data);
        }
      } catch (error) {
        console.error('Lỗi tải chi tiết món ăn:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchDetail();
  }, [foodId]);

  //   const handlePlanTrip = () => {
  //     if (!food) return;
  //     const prompt = `Tôi muốn đến ăn thử quán ${food.name} tại ${food.address}`;
  //     navigation.navigate('ChatScreen', { initialMessage: prompt });
  //   };

  const handleShare = async () => {
    try {
      await Share.share({
        message: `Đi ăn món này không? ${food?.name} - ${food?.address}`,
      });
    } catch (error) {
      console.log(error);
    }
  };

  if (loading) {
    return (
      <View className="flex-1 bg-white justify-center items-center">
        <ActivityIndicator size="large" color="#EA580C" />
      </View>
    );
  }

  if (!food) return null;

  return (
    <View className="flex-1 bg-white">
      <StatusBar barStyle="light-content" />

      <ScrollView
        className="flex-1 bg-gray-50"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 100 }}
      >
        {/* --- 1. SUPER HERO HEADER (Ảnh to tràn viền) --- */}
        <View className="relative h-96">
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
            {food.image_urls && food.image_urls.length > 0 ? (
              food.image_urls.map((url, index) => (
                <Image
                  key={index}
                  source={{ uri: url }}
                  style={{ width: SCREEN_WIDTH, height: 384 }} // h-96
                  resizeMode="cover"
                />
              ))
            ) : (
              <Image
                source={{ uri: 'https://via.placeholder.com/400' }}
                style={{ width: SCREEN_WIDTH, height: 384 }}
                resizeMode="cover"
              />
            )}
          </ScrollView>

          <View className="absolute bottom-0 w-full h-24 bg-black/20" />

          <View className="absolute top-12 left-0 right-0 px-4 flex-row justify-between items-center">
            <TouchableOpacity
              onPress={() => navigation.goBack()}
              className="bg-white/90 p-2.5 rounded-full shadow-lg"
            >
              <Ionicons name="arrow-back" size={24} color="#EA580C" />
            </TouchableOpacity>

            <View className="flex-row gap-3">
              <TouchableOpacity
                onPress={handleShare}
                className="bg-white/90 p-2.5 rounded-full shadow-lg"
              >
                <Ionicons
                  name="share-social-outline"
                  size={24}
                  color="#EA580C"
                />
              </TouchableOpacity>
              <TouchableOpacity className="bg-white/90 p-2.5 rounded-full shadow-lg">
                <Ionicons name="heart-outline" size={24} color="#EF4444" />
              </TouchableOpacity>
            </View>
          </View>

          <View className="absolute bottom-8 left-0 right-0 flex-row justify-center gap-2">
            {food.image_urls?.map((_, i) => (
              <View
                key={i}
                className={`h-2 rounded-full shadow-sm ${
                  i === activeSlide ? 'bg-orange-500 w-6' : 'bg-white/80 w-2'
                }`}
              />
            ))}
          </View>
        </View>

        <View className="-mt-6 px-4">
          <View className="bg-white rounded-3xl p-5 shadow-xl shadow-orange-100">
            <View className="flex-row justify-between items-start mb-2">
              <Text className="text-2xl font-extrabold text-gray-900 flex-1 mr-2 leading-8">
                {food.name}
              </Text>
              <View className="bg-orange-100 px-3 py-1 rounded-full">
                <Text className="text-orange-700 text-xs font-bold uppercase">
                  {food.type}
                </Text>
              </View>
            </View>

            <View className="flex-row items-center mb-4">
              <Ionicons name="star" size={16} color="#FBBF24" />
              <Text className="text-gray-800 font-bold ml-1">4.8</Text>
              <Text className="text-gray-400 text-sm ml-1">
                (1.2k đánh giá)
              </Text>
            </View>

            <View className="space-y-3">
              <View className="flex-row items-center">
                <View className="w-8 h-8 bg-green-50 items-center justify-center rounded-full mr-3">
                  <Ionicons name="wallet" size={16} color="#16A34A" />
                </View>
                <View>
                  <Text className="text-xs text-gray-400 font-bold uppercase">
                    Khoảng giá
                  </Text>
                  <Text className="text-gray-800 font-semibold text-base">
                    {food.price_range}
                  </Text>
                </View>
              </View>

              <View className="flex-row items-start pt-2 border-t border-gray-100">
                <View className="w-8 h-8 bg-red-50 items-center justify-center rounded-full mr-3 mt-1">
                  <Ionicons name="location" size={16} color="#EF4444" />
                </View>
                <View className="flex-1">
                  <Text className="text-xs text-gray-400 font-bold uppercase">
                    Địa chỉ
                  </Text>
                  <Text className="text-gray-800 font-medium leading-5 mt-0.5">
                    {food.address}
                  </Text>
                </View>
              </View>
            </View>
          </View>
        </View>

        <View className="px-5 mt-6">
          <Text className="text-lg font-bold text-gray-900 mb-2">
            Câu chuyện món ăn
          </Text>
          <Text className="text-gray-600 leading-6 text-base text-justify bg-white p-4 rounded-xl border border-gray-100">
            {food.description}
          </Text>
        </View>

        {food.sections && food.sections.length > 0 && (
          <View className="px-5 mt-8">
            <View className="flex-row items-center mb-4">
              <Ionicons name="flame" size={24} color="#EA580C" />
              <Text className="text-xl font-bold text-gray-900 ml-2">
                Món ngon phải thử
              </Text>
            </View>

            {food.sections.map((section, idx) => (
              <View
                key={idx}
                className="mb-6 bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100"
              >
                {/* Section Image */}
                {section.images && section.images.length > 0 && (
                  <Image
                    source={{ uri: section.images[0] }}
                    className="w-full h-48"
                    resizeMode="cover"
                  />
                )}

                <View className="p-4">
                  <View className="flex-row justify-between items-center mb-2">
                    <Text className="text-lg font-bold text-gray-900">
                      {section.title}
                    </Text>
                    <Ionicons
                      name="arrow-forward-circle"
                      size={24}
                      color="#EA580C"
                    />
                  </View>
                  <Text className="text-gray-600 leading-5">
                    {section.content}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        )}
      </ScrollView>

      <View className="absolute bottom-0 w-full bg-white border-t border-gray-100 px-5 py-4 pb-8 shadow-2xl">
        <View className="flex-row gap-3">
          <TouchableOpacity className="w-14 h-14 bg-gray-100 rounded-2xl items-center justify-center border border-gray-200">
            <Ionicons name="map" size={24} color="gray" />
          </TouchableOpacity>

          <TouchableOpacity
            // onPress={handlePlanTrip}
            className="flex-1 bg-orange-600 rounded-2xl flex-row justify-center items-center shadow-lg shadow-orange-300"
          >
            <Ionicons name="calendar" size={22} color="white" />
            <Text className="text-white font-bold text-lg ml-2">
              Lên kèo đi ăn
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}
