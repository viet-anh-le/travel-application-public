import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useRoute } from '@react-navigation/native';
import authService from '../../services/auth.service';

const ResetPasswordScreen = ({ navigation }: { navigation: any }) => {
  const route = useRoute<any>();

  // Lấy reset_token từ màn hình trước
  const { reset_token } = route.params;

  const [password, set_password] = useState('');
  const [confirm_password, set_confirm_password] = useState('');
  const [loading, set_loading] = useState(false);

  const handle_reset = async () => {
    if (password.length < 6) {
      Alert.alert('Lỗi', 'Mật khẩu phải có ít nhất 6 ký tự');
      return;
    }
    if (password !== confirm_password) {
      Alert.alert('Lỗi', 'Mật khẩu xác nhận không khớp');
      return;
    }

    set_loading(true);
    try {
      await authService.resetPassword({
        reset_token,
        password, // backend nhận key là 'password'
      });

      Alert.alert(
        'Thành công',
        'Mật khẩu đã được đặt lại. Vui lòng đăng nhập.',
        [{ text: 'Về đăng nhập', onPress: () => navigation.popToTop() }], // Quay về màn đầu tiên (Login)
      );
    } catch (error: any) {
      Alert.alert(
        'Lỗi',
        error.response?.data?.message || 'Không thể đặt lại mật khẩu',
      );
    } finally {
      set_loading(false);
    }
  };

  return (
    <View className="flex-1 bg-white px-6 justify-center">
      <Text className="text-3xl font-bold text-gray-900 mb-2">
        Đặt lại mật khẩu
      </Text>
      <Text className="text-gray-500 mb-8">
        Nhập mật khẩu mới cho tài khoản của bạn.
      </Text>

      {/* New Password */}
      <View className="mb-4">
        <Text className="text-sm font-semibold text-gray-700 mb-2 ml-1">
          Mật khẩu mới
        </Text>
        <TextInput
          className="h-12 border border-gray-200 bg-gray-50 rounded-xl px-4 text-base text-black"
          secureTextEntry
          placeholder="******"
          value={password}
          onChangeText={set_password}
        />
      </View>

      {/* Confirm Password */}
      <View className="mb-8">
        <Text className="text-sm font-semibold text-gray-700 mb-2 ml-1">
          Xác nhận mật khẩu
        </Text>
        <TextInput
          className="h-12 border border-gray-200 bg-gray-50 rounded-xl px-4 text-base text-black"
          secureTextEntry
          placeholder="******"
          value={confirm_password}
          onChangeText={set_confirm_password}
        />
      </View>

      <TouchableOpacity
        className={`h-14 rounded-xl flex-row justify-center items-center ${
          loading ? 'bg-blue-400' : 'bg-blue-600'
        }`}
        onPress={handle_reset}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text className="text-white text-lg font-bold">Lưu mật khẩu</Text>
        )}
      </TouchableOpacity>
    </View>
  );
};

export default ResetPasswordScreen;
