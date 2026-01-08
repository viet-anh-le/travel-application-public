import { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  Alert,
  TextInput,
  ScrollView,
  RefreshControl,
  Modal,
  Linking,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import { format, addDays, parseISO } from 'date-fns';
import Toast from 'react-native-toast-message';

import scheduleService from '../services/schedule.service';
import authService from '../services/auth.service';
import { ScheduleResponse, Activity, Itinerary } from '../types/schedule.type';

const DEFAULT_IMAGES = {
  HANOI: 'https://images.unsplash.com/photo-1555921015-5532091f6026?w=600&q=80',
  DANANG:
    'https://hoangphuan.com/wp-content/uploads/2024/07/tat-tan-tat-kinh-nghiem-du-lich-tour-da-nang-ma-ban-phai-biet.jpg',
  HCMC: 'https://lh3.googleusercontent.com/z2iQZ2iW_U3ocZw8bQn5nPFOCQntgNOpaB9BlIjNOLeHsOaPmBn4GoMgVXBkmDXmAtx8UCXUrAs7P6sOCJ4TgtWU895MujKe8pqTJsACeDFS9vzvT0AYgFLfhCvUkr788Er6N_Y-ht4zkJRkRGb7ZzE',
  GENERIC:
    'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=600&q=80',
};

const getCoverImage = (
  providedImage: string | null | undefined,
  locationName: string = '',
) => {
  if (providedImage) return providedImage;
  const normalizedLocation = locationName.toLowerCase().trim();
  if (normalizedLocation.includes('hà nội')) {
    return DEFAULT_IMAGES.HANOI;
  }
  if (normalizedLocation.includes('đà nẵng')) {
    return DEFAULT_IMAGES.DANANG;
  }
  if (
    normalizedLocation.includes('hồ chí minh') ||
    normalizedLocation.includes('sài gòn')
  ) {
    return DEFAULT_IMAGES.HCMC;
  }
  return DEFAULT_IMAGES.GENERIC;
};

const generateGoogleEvents = (schedule: ScheduleResponse) => {
  const events: any[] = [];
  const startDate = parseISO(schedule.start_date as unknown as string); // Handle string/date type

  schedule.itinerary.forEach((dayItem: Itinerary) => {
    const currentDate = addDays(startDate, dayItem.day - 1);
    const dateStr = format(currentDate, 'yyyy-MM-dd');

    dayItem.activities.forEach(act => {
      const startDateTime = `${dateStr}T${act.time_start}:00`;
      const endDateTime = `${dateStr}T${act.time_end}:00`;

      events.push({
        summary: `[Nomado] ${act.description}`,
        location: schedule.location,
        description: `Hoạt động ngày ${dayItem.day}: ${dayItem.title}`,
        start: { dateTime: startDateTime, timeZone: 'Asia/Ho_Chi_Minh' },
        end: { dateTime: endDateTime, timeZone: 'Asia/Ho_Chi_Minh' },
      });
    });
  });
  return events;
};

const TripDetailModal = ({
  visible,
  schedule,
  onClose,
  onRefresh,
  currentUserId,
}: {
  visible: boolean;
  schedule: ScheduleResponse | null;
  onClose: () => void;
  onRefresh: () => void;
  currentUserId: string | null;
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState<ScheduleResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [isSynced, setIsSynced] = useState(false);
  useEffect(() => {
    if (schedule) setEditData(JSON.parse(JSON.stringify(schedule)));
    setIsSynced(schedule?.is_schedule_completed);
  }, [schedule]);

  if (!schedule || !editData) return null;

  const handleRemoveActivity = (dayIndex: number, actIndex: number) => {
    if (!editData) return;
    const newData = JSON.parse(JSON.stringify(editData));
    newData.itinerary[dayIndex].activities.splice(actIndex, 1);
    setEditData(newData);
  };

  const handleSave = async () => {
    Alert.alert('Xác nhận', 'Lưu các thay đổi vào lịch trình?', [
      { text: 'Hủy', style: 'cancel' },
      {
        text: 'Lưu',
        onPress: async () => {
          try {
            setLoading(true);
            await scheduleService.updateSchedule(schedule.id, {
              accommodation: editData.accommodation,
              itinerary: editData.itinerary,
            });

            Toast.show({ type: 'success', text1: 'Cập nhật thành công!' });
            setIsEditing(false);
            onRefresh();
            onClose();
          } catch (error) {
            Toast.show({
              type: 'error',
              text1: 'Lỗi cập nhật',
              text2: 'Vui lòng thử lại',
            });
          } finally {
            setLoading(false);
          }
        },
      },
    ]);
  };

  const handleDelete = () => {
    Alert.alert('Cảnh báo', 'Bạn có chắc muốn xóa lịch trình này?', [
      { text: 'Hủy', style: 'cancel' },
      {
        text: 'Xóa',
        style: 'destructive',
        onPress: async () => {
          try {
            setLoading(true);
            await scheduleService.deleteSchedule(schedule.id);
            Toast.show({ type: 'success', text1: 'Đã xóa lịch trình' });
            onRefresh();
            onClose();
          } catch (error) {
            Toast.show({ type: 'error', text1: 'Lỗi khi xóa' });
          } finally {
            setLoading(false);
          }
        },
      },
    ]);
  };

  const handleSync = async () => {
    if (!currentUserId) {
      Toast.show({
        type: 'error',
        text1: 'Lỗi',
        text2: 'Không tìm thấy ID người dùng',
      });
      return;
    }
    try {
      setLoading(true);
      const authCheck = await authService.googleCalendarAuthenticate();
      console.log(`====authcheck = ${JSON.stringify(authCheck, null, 2)}`);
      if (authCheck.data && authCheck.data.url) {
        setLoading(false);
        Alert.alert(
          'Yêu cầu kết nối',
          'Bạn cần kết nối tài khoản Google Calendar để sử dụng tính năng này.',
          [
            { text: 'Để sau', style: 'cancel' },
            {
              text: 'Kết nối ngay',
              onPress: async () => {
                const url = authCheck.data.url;
                console.log('Trying to open URL:', url);
                await Linking.openURL(url);
              },
            },
          ],
        );
        return;
      }
      const events = generateGoogleEvents(schedule);

      await scheduleService.createCalendarEvent({
        schedule_id: schedule.id,
        user_id: currentUserId,
        events: events,
      });

      Toast.show({
        type: 'success',
        text1: 'Đồng bộ Google Calendar thành công!',
      });
      setIsSynced(true);
      onRefresh();
    } catch (error: any) {
      console.error(error);
      const msg = error.response?.data?.detail || error.message;

      if (error.response?.status === 401) {
        Alert.alert(
          'Phiên đăng nhập hết hạn',
          'Vui lòng kết nối lại Google Calendar.',
          [{ text: 'OK' }],
        );
      } else {
        Toast.show({
          type: 'error',
          text1: 'Lỗi đồng bộ',
          text2: msg,
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const finalCoverImageUri = getCoverImage(
    schedule.trip_cover_image,
    schedule.location,
  );

  const renderActivity = (
    dayIndex: number,
    act: Activity,
    actIndex: number,
  ) => {
    if (isEditing) {
      return (
        <View
          key={actIndex}
          className="mb-3 bg-white p-3 rounded border border-gray-200"
        >
          <View className="flex-row justify-between items-center mb-2">
            <View className="flex-row gap-2 items-center">
              <TextInput
                className="border border-gray-300 rounded p-1 w-16 text-center text-black"
                value={act.time_start}
                placeholder="00:00"
                onChangeText={t => {
                  const newData = { ...editData! };
                  newData.itinerary[dayIndex].activities[actIndex].time_start =
                    t;
                  setEditData(newData);
                }}
              />
              <Text>-</Text>
              <TextInput
                className="border border-gray-300 rounded p-1 w-16 text-center text-black"
                value={act.time_end}
                placeholder="00:00"
                onChangeText={t => {
                  const newData = { ...editData! };
                  newData.itinerary[dayIndex].activities[actIndex].time_end = t;
                  setEditData(newData);
                }}
              />
            </View>

            <TouchableOpacity
              onPress={() => handleRemoveActivity(dayIndex, actIndex)}
              className="p-2 bg-red-100 rounded-full"
            >
              <Ionicons name="trash-outline" size={20} color="red" />
            </TouchableOpacity>
          </View>
          <TextInput
            className="border border-gray-300 rounded p-2 text-sm"
            multiline
            value={act.description}
            onChangeText={t => {
              const newData = { ...editData };
              newData.itinerary[dayIndex].activities[actIndex].description = t;
              setEditData(newData);
            }}
          />
        </View>
      );
    }
    return (
      <View
        key={actIndex}
        className="mb-3 bg-gray-50 p-3 rounded-lg border-l-4 border-blue-500"
      >
        <Text className="font-bold text-gray-800">
          {act.time_start} - {act.time_end}
        </Text>
        <Text className="text-gray-600 mt-1">{act.description}</Text>
        <Text className="text-xs text-blue-500 mt-2 uppercase">{act.type}</Text>
      </View>
    );
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <SafeAreaView className="flex-1 bg-gray-50">
        <View className="flex-row justify-between items-center px-4 py-3 bg-white border-b border-gray-200">
          <TouchableOpacity onPress={onClose} className="p-2">
            <Ionicons name="close" size={28} color="#374151" />
          </TouchableOpacity>
          <Text
            className="text-lg font-bold text-gray-800 w-2/3 text-center"
            numberOfLines={1}
          >
            {schedule.location}
          </Text>
          <TouchableOpacity
            onPress={() => setIsEditing(!isEditing)}
            className="p-2"
          >
            <Text className="text-blue-600 font-bold text-base">
              {isEditing ? 'Hủy' : 'Sửa'}
            </Text>
          </TouchableOpacity>
        </View>

        <ScrollView className="flex-1 p-4">
          <Image
            source={{
              uri: finalCoverImageUri,
            }}
            className="w-full h-48 rounded-xl mb-4"
            resizeMode="cover"
          />

          <View className="bg-white p-4 rounded-xl mb-4 shadow-sm">
            {schedule.weather_summary && (
              <View className="flex-row items-start mb-4 border-b border-gray-100 pb-4">
                <View className="bg-orange-100 p-2 rounded-full mr-3 mt-1">
                  <Ionicons name="partly-sunny" size={24} color="#EA580C" />
                </View>
                <View className="flex-1">
                  <Text className="text-sm font-bold text-gray-500 uppercase mb-1">
                    Thời tiết dự kiến
                  </Text>
                  <View className="flex-row items-baseline gap-2">
                    <Text className="text-2xl font-bold text-gray-900">
                      {schedule.weather_summary.avg_temp}°C
                    </Text>
                    <Text className="text-gray-600 text-sm font-medium">
                      {schedule.weather_summary.condition}
                    </Text>
                  </View>
                  {schedule.weather_summary.notes && (
                    <Text className="text-gray-500 text-xs mt-1 italic leading-4">
                      "{schedule.weather_summary.notes}"
                    </Text>
                  )}
                </View>
              </View>
            )}
            <View className="flex-row items-center mb-2">
              <Ionicons name="bed" size={20} color="#2563EB" />
              <Text className="font-bold text-gray-700 ml-2">Nơi lưu trú</Text>
            </View>
            {isEditing ? (
              <View>
                <TextInput
                  value={editData.accommodation?.name}
                  onChangeText={t =>
                    setEditData({
                      ...editData,
                      accommodation: {
                        ...editData.accommodation,
                        name: t,
                      } as any,
                    })
                  }
                  className="border border-gray-300 p-2 rounded mb-2"
                  placeholder="Tên khách sạn"
                />
                <TextInput
                  value={editData.accommodation?.address}
                  onChangeText={t =>
                    setEditData({
                      ...editData,
                      accommodation: {
                        ...editData.accommodation,
                        address: t,
                      } as any,
                    })
                  }
                  className="border border-gray-300 p-2 rounded"
                  placeholder="Địa chỉ"
                />
              </View>
            ) : (
              <View>
                <Text className="text-base font-semibold">
                  {schedule.accommodation?.name || 'Chưa chọn khách sạn'}
                </Text>
                <Text className="text-gray-500 text-sm">
                  {schedule.accommodation?.address}
                </Text>
              </View>
            )}
          </View>

          {editData.itinerary.map((dayItem: Itinerary, idx: number) => (
            <View key={idx} className="mb-6">
              <Text className="text-lg font-bold text-gray-900 mb-2">
                Ngày {dayItem.day}: {dayItem.title}
              </Text>
              {dayItem.activities.map((act, actIdx) =>
                renderActivity(idx, act, actIdx),
              )}
            </View>
          ))}
          {schedule.tips && schedule.tips.length > 0 && (
            <View className="mb-6">
              <Text className="text-lg font-bold text-gray-900 mb-3">
                Lưu ý quan trọng
              </Text>
              <View className="bg-yellow-50 p-4 rounded-xl border border-yellow-200">
                {schedule.tips.map((tip, idx) => (
                  <View
                    key={idx}
                    className="flex-row items-start mb-3 last:mb-0"
                  >
                    <Ionicons
                      name="bulb-outline"
                      size={18}
                      color="#D97706"
                      style={{ marginTop: 2 }}
                    />
                    <Text className="ml-3 text-yellow-900 text-sm flex-1 leading-5">
                      {tip}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          )}
        </ScrollView>

        <View className="p-4 bg-white border-t border-gray-200">
          {loading ? (
            <ActivityIndicator size="large" color="#2563EB" />
          ) : isEditing ? (
            <TouchableOpacity
              onPress={handleSave}
              className="bg-green-600 p-4 rounded-xl items-center"
            >
              <Text className="text-white font-bold">Lưu thay đổi</Text>
            </TouchableOpacity>
          ) : (
            <View className="gap-3">
              <TouchableOpacity
                onPress={handleSync}
                disabled={isSynced}
                className={`p-4 rounded-xl items-center flex-row justify-center gap-2 ${
                  isSynced ? 'bg-gray-400' : 'bg-blue-600'
                }`}
              >
                <Ionicons name="logo-google" size={20} color="white" />
                <Text className="text-white font-bold">
                  {isSynced
                    ? 'Đã đồng bộ Calendar'
                    : 'Thêm vào Google Calendar'}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={handleDelete}
                className="p-4 rounded-xl items-center bg-red-50 border border-red-200"
              >
                <Text className="text-red-600 font-bold">Xóa kế hoạch</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </SafeAreaView>
    </Modal>
  );
};

export default function MyPlanScreen() {
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [schedules, setSchedules] = useState<ScheduleResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedSchedule, setSelectedSchedule] =
    useState<ScheduleResponse | null>(null);
  const [modalVisible, setModalVisible] = useState(false);

  const getUserId = async () => {
    try {
      const jsonValue = await AsyncStorage.getItem('auth-storage');

      if (jsonValue) {
        const parsedData = JSON.parse(jsonValue);
        return parsedData?.state?.user?.id || parsedData?.user?.id || null;
      }
      return null;
    } catch (e) {
      console.error('Lỗi lấy User ID:', e);
      return null;
    }
  };

  const fetchSchedules = useCallback(async () => {
    try {
      setLoading(true);
      const res = await scheduleService.getScheduleByUserId(currentUserId, {
        limit: 10,
      });

      if (res.data) {
        setSchedules(res.data.docs);
      }
    } catch (error) {
      console.error(error);
      Toast.show({ type: 'error', text1: 'Không thể tải lịch sử' });
    } finally {
      setLoading(false);
    }
  }, [currentUserId, isCheckingAuth]);

  useEffect(() => {
    const initUser = async () => {
      const id = await getUserId();
      if (id) {
        setCurrentUserId(id);
      }
      setIsCheckingAuth(false);
    };
    initUser();
  }, []);

  useEffect(() => {
    if (currentUserId) {
      fetchSchedules();
    }
  }, [isCheckingAuth, currentUserId, fetchSchedules]);

  const renderItem = ({ item }: { item: ScheduleResponse }) => (
    <TouchableOpacity
      className="bg-white mb-4 rounded-2xl shadow-sm elevation-3 overflow-hidden"
      activeOpacity={0.9}
      onPress={() => {
        setSelectedSchedule(item);
        setModalVisible(true);
      }}
    >
      <Image
        source={{
          uri:
            item.trip_cover_image ||
            'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800',
        }}
        className="w-full h-40"
      />
      <View className="p-4">
        <View className="flex-row justify-between items-center mb-1">
          <Text className="text-xl font-bold text-gray-900">
            {item.location}
          </Text>
          {item.is_schedule_completed && (
            <Ionicons name="checkmark-circle" color="green" size={20} />
          )}
        </View>
        <Text className="text-gray-500 text-sm">
          {format(new Date(item.start_date), 'dd/MM/yyyy')} •{' '}
          {item.duration_days} ngày
        </Text>
      </View>
    </TouchableOpacity>
  );

  if (isCheckingAuth) {
    return (
      <SafeAreaView className="flex-1 bg-gray-50 justify-center items-center">
        <ActivityIndicator size="large" color="#2563EB" />
        <Text className="mt-2 text-gray-500">
          Đang tải thông tin người dùng...
        </Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <View className="px-5 py-4 bg-white border-b border-gray-200">
        <Text className="text-2xl font-bold text-gray-900">
          Kế hoạch của tôi
        </Text>
      </View>

      <FlatList
        data={schedules}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        contentContainerStyle={{ padding: 16 }}
        refreshControl={
          <RefreshControl refreshing={loading} onRefresh={fetchSchedules} />
        }
        ListEmptyComponent={
          !loading && (
            <View className="items-center mt-20">
              <Ionicons name="map-outline" size={64} color="#ccc" />
              <Text className="text-gray-500 mt-4">
                Bạn chưa có lịch trình nào
              </Text>
            </View>
          )
        }
      />

      <TripDetailModal
        visible={modalVisible}
        schedule={selectedSchedule}
        onClose={() => setModalVisible(false)}
        onRefresh={fetchSchedules}
        currentUserId={currentUserId}
      />
    </SafeAreaView>
  );
}
