import { View, Text, TouchableOpacity, Image, Alert } from 'react-native';
import { useAuthStore } from '../stores/auth.store';

const ProfileScreen = () => {
  // 1. Lấy user info và hàm logout từ Store
  const user = useAuthStore(state => state.user);
  const logout_action = useAuthStore(state => state.logout);

  const handle_logout = () => {
    Alert.alert('Đăng xuất', 'Bạn có chắc chắn muốn đăng xuất khỏi Nomado?', [
      { text: 'Hủy', style: 'cancel' },
      {
        text: 'Đồng ý',
        style: 'destructive',
        onPress: () => {
          // 2. Gọi hàm logout -> App tự chuyển về Login
          logout_action();
        },
      },
    ]);
  };

  return (
    <View className="flex-1 bg-white items-center pt-20 px-6">
      {/* Avatar */}
      <View className="mb-6 shadow-lg shadow-blue-200">
        <Image
          source={{ uri: user?.avatar || 'https://i.pravatar.cc/150' }}
          className="w-24 h-24 rounded-full border-4 border-[#061bff]"
        />
      </View>

      {/* User Info */}
      <Text className="text-2xl font-bold text-gray-800 mb-1">
        {user?.full_name || 'Người dùng Nomado'}
      </Text>
      <Text className="text-gray-500 mb-10">
        {user?.email || 'email@example.com'}
      </Text>

      {/* Logout Button */}
      <TouchableOpacity
        className="w-full bg-red-50 py-4 rounded-xl items-center border border-red-100 active:bg-red-100"
        onPress={handle_logout}
      >
        <Text className="text-red-500 font-bold text-lg">Đăng xuất</Text>
      </TouchableOpacity>

      <Text className="mt-auto mb-10 text-gray-300 text-xs">
        Phiên bản 1.0.0
      </Text>
    </View>
  );
};

export default ProfileScreen;
