import { useEffect, useState } from 'react';
import {
  View,
  Text,
  Image,
  ScrollView,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  StatusBar,
  Dimensions,
} from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { Ionicons } from '@react-native-vector-icons/ionicons';

import placeService from '../services/place.service';
import { PlaceWithRelevantResponse } from '../types/place.type';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

type ParamList = {
  Detail: { placeId: string; placeName?: string };
};

export default function PlaceDetailScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<RouteProp<ParamList, 'Detail'>>();
  const { placeId } = route.params;

  const [place, setPlace] = useState<PlaceWithRelevantResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeSlide, setActiveSlide] = useState(0);

  useEffect(() => {
    const fetchDetail = async () => {
      try {
        setLoading(true);
        const res = await placeService.getPlaceById(placeId);
        if (res.data) {
          setPlace(res.data);
        }
      } catch (error) {
        console.error('Lỗi tải chi tiết:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchDetail();
  }, [placeId]);

  if (loading) {
    return (
      <View className="flex-1 bg-white justify-center items-center">
        <ActivityIndicator size="large" color="#2563EB" />
      </View>
    );
  }

  if (!place) {
    return (
      <View className="flex-1 bg-white justify-center items-center">
        <Text className="text-gray-500">Không tìm thấy địa điểm.</Text>
        <TouchableOpacity onPress={() => navigation.goBack()} className="mt-4">
          <Text className="text-blue-600 font-bold">Quay lại</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-white">
      <StatusBar barStyle="light-content" />

      <ScrollView
        className="flex-1 bg-white"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 100 }}
      >
        <View className="relative h-72">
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
            {place.image_urls && place.image_urls.length > 0 ? (
              place.image_urls.map((url, index) => (
                <Image
                  key={index}
                  source={{ uri: url }}
                  style={{ width: SCREEN_WIDTH, height: 288 }}
                  resizeMode="cover"
                />
              ))
            ) : (
              <Image
                source={{ uri: 'https://via.placeholder.com/400' }}
                style={{ width: SCREEN_WIDTH, height: 288 }}
                resizeMode="cover"
              />
            )}
          </ScrollView>

          <TouchableOpacity
            onPress={() => navigation.goBack()}
            className="absolute top-12 left-4 bg-black/30 p-2 rounded-full"
          >
            <Ionicons name="arrow-back" size={24} color="white" />
          </TouchableOpacity>

          <View className="absolute bottom-4 left-0 right-0 flex-row justify-center gap-2">
            {place.image_urls?.map((_, i) => (
              <View
                key={i}
                className={`h-2 rounded-full ${
                  i === activeSlide ? 'bg-white w-6' : 'bg-white/50 w-2'
                }`}
              />
            ))}
          </View>
        </View>

        <View className="px-5 py-6 -mt-6 bg-white rounded-t-3xl">
          <View className="flex-row justify-between items-start">
            <View className="flex-1 mr-2">
              <Text className="text-2xl font-bold text-gray-900 mb-1">
                {place.name}
              </Text>
              <View className="flex-row items-center mb-4">
                <Ionicons name="location" size={16} color="#EF4444" />
                <Text className="text-gray-600 ml-1 text-base font-medium">
                  {place.city?.name}, Việt Nam
                </Text>
              </View>
            </View>
            <View className="bg-blue-100 px-3 py-1 rounded-full mt-1">
              <Text className="text-blue-700 text-xs font-bold uppercase">
                {place.type}
              </Text>
            </View>
          </View>

          <View className="flex-row gap-3 mb-6">
            {place.opening_hours && (
              <View className="flex-1 flex-row items-center bg-green-50 px-3 py-3 rounded-xl border border-green-100">
                <View className="bg-green-100 p-2 rounded-full mr-3">
                  <Ionicons name="time" size={20} color="#16A34A" />
                </View>
                <View className="flex-1">
                  <Text className="text-xs text-gray-500 uppercase font-bold mb-0.5">
                    Giờ mở cửa
                  </Text>
                  <Text className="text-gray-800 font-semibold flex-wrap">
                    {place.opening_hours}
                  </Text>
                </View>
              </View>
            )}

            {place.price_range && (
              <View className="flex-1 flex-row items-center bg-orange-50 px-3 py-3 rounded-xl border border-orange-100">
                <View className="bg-orange-100 p-2 rounded-full mr-3">
                  <Ionicons name="ticket" size={20} color="#EA580C" />
                </View>
                <View className="flex-1">
                  <Text className="text-xs text-gray-500 uppercase font-bold mb-0.5">
                    Giá vé
                  </Text>
                  <Text className="text-gray-800 font-semibold flex-wrap">
                    {place.price_range}
                  </Text>
                </View>
              </View>
            )}
          </View>

          <View className="h-[1px] bg-gray-100 w-full mb-6" />

          <View className="mb-6">
            <Text className="text-lg font-bold text-gray-900 mb-2">
              Tổng quan
            </Text>
            <Text className="text-gray-600 leading-6 text-base text-justify">
              {place.description}
            </Text>
          </View>

          {place.specialties && place.specialties.length > 0 && (
            <View className="mb-6">
              <View className="flex-row items-center mb-3">
                <Ionicons name="restaurant" size={20} color="#F59E0B" />
                <Text className="text-lg font-bold text-gray-900 ml-2">
                  Có gì ngon quanh đây?
                </Text>
              </View>
              <View className="flex-row flex-wrap gap-2">
                {place.specialties.map((item, idx) => (
                  <View
                    key={idx}
                    className="bg-yellow-50 px-3 py-2 rounded-lg border border-yellow-100"
                  >
                    <Text className="text-yellow-800 font-medium text-sm">
                      {item}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {place.sections && place.sections.length > 0 && (
            <View className="mb-6">
              <Text className="text-lg font-bold text-gray-900 mb-4">
                Khám phá chi tiết
              </Text>

              {place.sections.map((section, idx) => (
                <View key={idx} className="mb-6 bg-white">
                  <View className="flex-row items-center mb-2">
                    <View className="w-1 h-6 bg-blue-600 mr-3 rounded-full" />
                    <Text className="font-bold text-gray-800 text-lg flex-1">
                      {section.title}
                    </Text>
                  </View>

                  <Text className="text-gray-600 leading-6 mb-3 pl-4">
                    {section.content}
                  </Text>

                  {section.images && section.images.length > 0 && (
                    <FlatList
                      horizontal
                      showsHorizontalScrollIndicator={false}
                      data={section.images}
                      keyExtractor={img => img}
                      renderItem={({ item: imgUrl }) => (
                        <Image
                          source={{ uri: imgUrl }}
                          className="w-40 h-28 rounded-lg mr-3 bg-gray-200"
                          resizeMode="cover"
                        />
                      )}
                      contentContainerStyle={{ paddingLeft: 16 }}
                    />
                  )}
                </View>
              ))}
            </View>
          )}

          {place.related_posts && place.related_posts.length > 0 && (
            <View>
              <Text className="text-lg font-bold text-gray-900 mb-4">
                Có thể bạn cũng thích
              </Text>
              <FlatList
                horizontal
                showsHorizontalScrollIndicator={false}
                data={place.related_posts}
                keyExtractor={(item: any) => item.id || item._id}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    className="mr-4 w-44 bg-white rounded-xl border border-gray-100 shadow-sm pb-2"
                    onPress={() =>
                      navigation.push('PlaceDetailScreen', {
                        placeId: item.id || item._id,
                      })
                    }
                  >
                    <Image
                      source={{
                        uri:
                          item.image_urls?.[0] ||
                          'https://via.placeholder.com/150',
                      }}
                      className="w-full h-32 rounded-t-xl bg-gray-200"
                    />
                    <View className="p-2">
                      <Text
                        className="font-bold text-gray-800"
                        numberOfLines={1}
                      >
                        {item.name}
                      </Text>
                      <Text className="text-xs text-gray-500 mt-1">
                        {item.city?.name}
                      </Text>
                    </View>
                  </TouchableOpacity>
                )}
              />
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
}
