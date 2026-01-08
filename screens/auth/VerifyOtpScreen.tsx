import React, { useState, useEffect } from 'react';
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

const VerifyOtpScreen = ({ navigation }: { navigation: any }) => {
  const route = useRoute<any>();

  // Lấy dữ liệu truyền từ màn hình trước
  const { user_id, email, expire_in } = route.params;

  const [otp, set_otp] = useState('');
  const [loading, set_loading] = useState(false);
  const [timer, set_timer] = useState(expire_in || 120);

  // Logic đếm ngược
  useEffect(() => {
    let interval = setInterval(() => {
      set_timer((prev: number) => {
        if (prev <= 0) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const format_time = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const handle_verify = async () => {
    if (otp.length < 6) {
      Alert.alert('Lỗi', 'Vui lòng nhập đủ 6 ký tự OTP');
      return;
    }
    set_loading(true);
    try {
      const response = await authService.verifyOtp({
        user_id: String(user_id),
        otp,
      });

      const { reset_token } = response.data;
      navigation.navigate('ResetPassword', { reset_token });
    } catch (error: any) {
      Alert.alert('Lỗi', error.response?.data?.message || 'OTP không đúng');
    } finally {
      set_loading(false);
    }
  };

  const handle_resend = async () => {
    if (timer > 0) return;

    set_loading(true);
    try {
      await authService.resendOtp(String(user_id));
      set_timer(120);
      Alert.alert('Thông báo', 'Đã gửi lại mã OTP vào email của bạn');
    } catch (error: any) {
      Alert.alert('Lỗi', 'Không thể gửi lại OTP');
    } finally {
      set_loading(false);
    }
  };

  return (
    <View className="flex-1 bg-white px-6 justify-center">
      <Text className="text-3xl font-bold text-gray-900 mb-2">
        Xác thực OTP
      </Text>
      <Text className="text-gray-500 mb-8">
        Mã OTP đã được gửi đến{' '}
        <Text className="font-bold text-black">{email}</Text>. Vui lòng nhập mã
        để tiếp tục.
      </Text>

      {/* Input OTP */}
      <TextInput
        className="h-14 border border-gray-300 rounded-xl px-4 text-center text-2xl tracking-widest font-bold mb-6 focus:border-blue-600 text-black"
        placeholder="000000"
        placeholderTextColor="#ccc"
        keyboardType="number-pad"
        maxLength={6}
        value={otp}
        onChangeText={set_otp}
      />

      {/* Button Verify */}
      <TouchableOpacity
        className={`h-14 rounded-xl flex-row justify-center items-center ${
          loading ? 'bg-blue-400' : 'bg-blue-600'
        }`}
        onPress={handle_verify}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text className="text-white text-lg font-bold">Xác nhận</Text>
        )}
      </TouchableOpacity>

      {/* Resend OTP + Timer */}
      <View className="flex-row justify-center mt-6">
        <Text className="text-gray-500">Bạn chưa nhận được mã? </Text>
        {timer > 0 ? (
          <Text className="text-blue-600 font-bold">
            Gửi lại sau {format_time(timer)}
          </Text>
        ) : (
          <TouchableOpacity onPress={handle_resend}>
            <Text className="text-blue-600 font-bold underline">
              Gửi lại ngay
            </Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

export default VerifyOtpScreen;
