import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import authService from '../../services/auth.service';

const ForgotPasswordScreen = ({ navigation }: { navigation: any }) => {
  // State
  const [email, set_email] = useState('');
  const [loading, set_loading] = useState(false);

  // Xử lý submit
  const handle_submit = async () => {
    if (!email.trim()) {
      Alert.alert('Thông báo', 'Vui lòng nhập địa chỉ email');
      return;
    }

    const email_regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email_regex.test(email)) {
      Alert.alert('Lỗi', 'Email không đúng định dạng');
      return;
    }

    set_loading(true);
    try {
      const response = await authService.forgotPassword(email);
      const { user_id, expire_in } = response.data; // Backend trả về user_id và expireIn

      // Chuyển sang màn hình OTP, mang theo user_id và email
      navigation.navigate('VerifyOtp', {
        user_id: user_id,
        email: email,
        expire_in: expire_in,
      });
    } catch (error: any) {
      console.log('Forgot Password Error:', error);
      const msg = error.response?.data?.message || 'Có lỗi xảy ra.';
      Alert.alert('Lỗi', msg);
    } finally {
      set_loading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      className="flex-1 bg-white"
    >
      <View className="flex-1 justify-center px-6">
        {/* Header */}
        <View className="mb-8">
          <Text className="text-3xl font-bold text-gray-900 mb-2">
            Quên mật khẩu?
          </Text>
          <Text className="text-base text-gray-500 leading-6">
            Đừng lo lắng! Nhập email đã đăng ký tài khoản Nomdado và chúng tôi
            sẽ gửi hướng dẫn khôi phục cho bạn.
          </Text>
        </View>

        {/* Form Input */}
        <View className="mb-6">
          <Text className="text-sm font-semibold text-gray-700 mb-2 ml-1">
            Email
          </Text>
          <TextInput
            className="h-12 border border-gray-200 bg-gray-50 rounded-xl px-4 text-base text-gray-900 focus:border-blue-500"
            placeholder="nomdado@example.com"
            placeholderTextColor="#9CA3AF"
            value={email}
            onChangeText={set_email}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
          />
        </View>

        {/* Submit Button */}
        <TouchableOpacity
          className={`h-14 rounded-xl flex-row justify-center items-center shadow-sm ${
            loading ? 'bg-blue-400' : 'bg-blue-600'
          }`}
          onPress={handle_submit}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text className="text-white text-lg font-bold">Gửi yêu cầu</Text>
          )}
        </TouchableOpacity>

        {/* Back Button */}
        <TouchableOpacity
          className="mt-6 items-center py-3"
          onPress={() => navigation.goBack()}
        >
          <Text className="text-blue-600 text-base font-medium">
            Quay lại Đăng nhập
          </Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
};

export default ForgotPasswordScreen;
