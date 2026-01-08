import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StatusBar,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuthStore } from '../../stores/auth.store';

const MENU_ITEMS = [
  {
    id: 'city',
    title: 'Thành phố',
    subtitle: 'Quản lý các tỉnh/thành',
    icon: 'map',
    color: '#3B82F6',
    route: 'AdminCityList',
  },
  {
    id: 'place',
    title: 'Địa điểm',
    subtitle: 'Danh lam, tham quan',
    icon: 'location',
    color: '#10B981',
    route: 'AdminPlaceList',
  },
  {
    id: 'food',
    title: 'Ẩm thực',
    subtitle: 'Món ăn, nhà hàng',
    icon: 'restaurant',
    color: '#F97316',
    route: 'AdminFoodList',
  },
  {
    id: 'festival',
    title: 'Lễ hội',
    subtitle: 'Sự kiện văn hóa',
    icon: 'bonfire',
    color: '#EF4444',
    route: 'AdminFestivalList',
  },
  {
    id: 'accommodation',
    title: 'Lưu trú',
    subtitle: 'Khách sạn, Resort',
    icon: 'bed',
    color: '#8B5CF6',
    route: 'AdminAccommodationList',
  },
];

export default function DashboardScreen() {
  const navigation = useNavigation<any>();
  const { user, logout } = useAuthStore();

  const handleLogout = () => {
    Alert.alert('Đăng xuất', 'Bạn có chắc chắn muốn đăng xuất?', [
      { text: 'Hủy', style: 'cancel' },
      {
        text: 'Đăng xuất',
        style: 'destructive',
        onPress: () => logout(),
      },
    ]);
  };

  const handleNavigate = (route: string) => {
    navigation.navigate(route);
  };

  const handleKnowledgeImport = () => {
    navigation.navigate('AdminKnowledgeImport');
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <StatusBar barStyle="dark-content" backgroundColor="#f9fafb" />

      {/* HEADER */}
      <View className="px-6 py-4 flex-row justify-between items-center bg-white border-b border-gray-100">
        <View>
          <Text className="text-gray-500 text-xs uppercase font-bold tracking-wider">
            Admin Portal
          </Text>
          <Text className="text-xl font-bold text-gray-800">
            Xin chào, {user?.full_name || 'Admin'} 👋
          </Text>
        </View>
        <TouchableOpacity
          onPress={handleLogout}
          className="bg-gray-100 p-2 rounded-full"
        >
          <Ionicons name="log-out-outline" size={24} color="#EF4444" />
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={{ padding: 16 }}
        showsVerticalScrollIndicator={false}
      >
        {/* SECTION: KNOWLEDGE BASE (RAG) */}
        <View className="mb-6">
          <Text className="text-gray-700 font-bold mb-3 text-base">
            Dữ liệu AI (Knowledge Base)
          </Text>
          <TouchableOpacity
            onPress={handleKnowledgeImport}
            className="bg-[#061bff] rounded-2xl p-4 flex-row items-center shadow-md shadow-blue-200"
          >
            <View className="bg-white/20 p-3 rounded-xl mr-4">
              <Ionicons name="cloud-upload-outline" size={28} color="white" />
            </View>
            <View className="flex-1">
              <Text className="text-white font-bold text-lg">
                Import Dữ liệu
              </Text>
              <Text className="text-blue-100 text-sm">
                Nạp Excel hoặc File văn bản cho RAG
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={24} color="white" />
          </TouchableOpacity>
        </View>

        {/* SECTION: RESOURCE MANAGEMENT */}
        <View>
          <Text className="text-gray-700 font-bold mb-3 text-base">
            Quản lý Tài nguyên
          </Text>

          <View className="flex-row flex-wrap justify-between">
            {MENU_ITEMS.map(item => (
              <TouchableOpacity
                key={item.id}
                onPress={() => handleNavigate(item.route)}
                className="w-[48%] bg-white rounded-2xl p-4 mb-4 shadow-sm border border-gray-100"
                activeOpacity={0.7}
              >
                <View
                  style={{ backgroundColor: `${item.color}15` }} // Màu nền nhạt (15% opacity)
                  className="w-12 h-12 rounded-xl items-center justify-center mb-3"
                >
                  <Ionicons
                    name={item.icon as any}
                    size={24}
                    color={item.color}
                  />
                </View>
                <Text className="font-bold text-gray-800 text-base mb-1">
                  {item.title}
                </Text>
                <Text className="text-gray-400 text-xs" numberOfLines={1}>
                  {item.subtitle}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
