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
} from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import { format, differenceInDays, parseISO, isWithinInterval } from 'date-fns';
import { vi } from 'date-fns/locale';

import festivalService from '../services/festival.service';
import { FestivalResponse } from '../types/festival.type';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

type ParamList = {
  Detail: { festivalId: string };
};

export default function FestivalDetailScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<RouteProp<ParamList, 'Detail'>>();
  const { festivalId } = route.params;

  const [festival, setFestival] = useState<FestivalResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeSlide, setActiveSlide] = useState(0);

  useEffect(() => {
    const fetchDetail = async () => {
      try {
        setLoading(true);
        const res = await festivalService.getFestivalById(festivalId);
        if (res.data) {
          setFestival(res.data);
        }
      } catch (error) {
        console.error('Lỗi tải chi tiết lễ hội:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchDetail();
  }, [festivalId]);

  //   const handlePlanTrip = () => {
  //     if (!festival) return;
  //     const prompt = `Tôi muốn tham gia ${festival.name} tại ${
  //       festival.city?.name
  //     } diễn ra vào tháng ${new Date(festival.start_date).getMonth() + 1}`;
  //     navigation.navigate('ChatScreen', { initialMessage: prompt });
  //   };

  const getEventStatus = (start: string, end: string) => {
    const now = new Date();
    const startDate = parseISO(start);
    const endDate = parseISO(end);

    if (now < startDate) {
      const diff = differenceInDays(startDate, now);
      return {
        label: `Sắp diễn ra (${diff} ngày nữa)`,
        color: 'bg-blue-500',
        icon: 'hourglass-outline',
      };
    } else if (isWithinInterval(now, { start: startDate, end: endDate })) {
      return {
        label: 'Đang diễn ra',
        color: 'bg-green-500',
        icon: 'radio-outline',
      };
    } else {
      return {
        label: 'Đã kết thúc',
        color: 'bg-gray-400',
        icon: 'flag-outline',
      };
    }
  };

  if (loading) {
    return (
      <View className="flex-1 bg-white justify-center items-center">
        <ActivityIndicator size="large" color="#9333EA" />
      </View>
    );
  }

  if (!festival) return null;

  const status = getEventStatus(festival.start_date, festival.end_date);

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
            {festival.image_urls && festival.image_urls.length > 0 ? (
              festival.image_urls.map((url, index) => (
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

          <View className="absolute bottom-0 w-full h-32 bg-black/40" />

          <TouchableOpacity
            onPress={() => navigation.goBack()}
            className="absolute top-12 left-4 bg-white/20 backdrop-blur-md p-2 rounded-full"
          >
            <Ionicons name="arrow-back" size={24} color="white" />
          </TouchableOpacity>

          <View className="absolute bottom-20 left-0 right-0 flex-row justify-center gap-2">
            {festival.image_urls?.map((_, i) => (
              <View
                key={i}
                className={`h-2 rounded-full ${
                  i === activeSlide ? 'bg-purple-500 w-6' : 'bg-white/50 w-2'
                }`}
              />
            ))}
          </View>

          <View className="absolute bottom-4 left-4 right-4">
            <View
              className={`${status.color} self-start px-3 py-1 rounded-full flex-row items-center mb-2`}
            >
              <Ionicons name={status.icon as any} size={12} color="white" />
              <Text className="text-white text-xs font-bold ml-1 uppercase">
                {status.label}
              </Text>
            </View>
            <Text className="text-3xl font-extrabold text-white shadow-sm leading-8">
              {festival.name}
            </Text>
            <View className="flex-row items-center mt-2">
              <Ionicons name="location" size={16} color="white" />
              <Text className="text-white ml-1 font-medium">
                {festival.city?.name}, Việt Nam
              </Text>
            </View>
          </View>
        </View>

        <View className="-mt-4 mx-4">
          <View className="bg-white rounded-2xl p-5 shadow-lg shadow-purple-200 border border-purple-50 flex-row items-center justify-between">
            <View className="items-center flex-1">
              <Text className="text-gray-400 text-xs font-bold uppercase mb-1">
                Bắt đầu
              </Text>
              <Text className="text-2xl font-bold text-purple-700">
                {format(parseISO(festival.start_date), 'dd')}
              </Text>
              <Text className="text-gray-600 font-medium">
                Thg{' '}
                {format(parseISO(festival.start_date), 'MM', { locale: vi })}
              </Text>
            </View>

            <View className="items-center px-2">
              <Ionicons name="arrow-forward" size={20} color="#E9D5FF" />
              <Text className="text-xs text-purple-400 font-bold mt-1">
                {differenceInDays(
                  parseISO(festival.end_date),
                  parseISO(festival.start_date),
                )}{' '}
                ngày
              </Text>
            </View>

            <View className="items-center flex-1">
              <Text className="text-gray-400 text-xs font-bold uppercase mb-1">
                Kết thúc
              </Text>
              <Text className="text-2xl font-bold text-purple-700">
                {format(parseISO(festival.end_date), 'dd')}
              </Text>
              <Text className="text-gray-600 font-medium">
                Thg {format(parseISO(festival.end_date), 'MM', { locale: vi })}
              </Text>
            </View>
          </View>
        </View>

        <View className="px-5 mt-8">
          <View className="flex-row items-center mb-3">
            <View className="w-1 h-6 bg-purple-600 mr-3 rounded-full" />
            <Text className="text-xl font-bold text-gray-900">
              Về sự kiện này
            </Text>
          </View>

          <Text className="text-gray-600 leading-7 text-base text-justify">
            {festival.description}
          </Text>
        </View>
      </ScrollView>

      <View className="absolute bottom-0 w-full bg-white border-t border-gray-100 px-5 py-4 pb-8 shadow-2xl">
        <View className="flex-row gap-3">
          <TouchableOpacity className="w-14 h-14 bg-gray-50 rounded-2xl items-center justify-center border border-gray-200">
            <Ionicons name="notifications-outline" size={24} color="gray" />
          </TouchableOpacity>

          <TouchableOpacity
            // onPress={handlePlanTrip}
            className="flex-1 bg-purple-600 rounded-2xl flex-row justify-center items-center shadow-lg shadow-purple-300"
          >
            <Ionicons name="ticket-outline" size={24} color="white" />
            <Text className="text-white font-bold text-lg ml-2">
              Lên kế hoạch tham gia
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}
