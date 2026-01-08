import { useState } from 'react';
import { useNavigation } from '@react-navigation/native';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ActivityIndicator,
} from 'react-native';

import authService from '../../services/auth.service';
import { useAuthStore } from '../../stores/auth.store';

const LoginAdminScreen = ({ navigation }: { navigation: any }) => {
  const login_action = useAuthStore(state => state.login);
  const [email, set_email] = useState('');
  const [password, set_password] = useState('');
  const [show_password, set_show_password] = useState(false);
  const [loading, set_loading] = useState(false);

  const handle_login = async () => {
    if (!email || !password) {
      Alert.alert('Lỗi', 'Vui lòng nhập Email và Mật khẩu quản trị.');
      return;
    }

    set_loading(true);
    try {
      const response = await authService.signin({ email, password });
      const { access_token, refresh_token, user } = response.data;

      if (user.role !== 'admin') {
        Alert.alert(
          'Truy cập bị từ chối',
          'Tài khoản này không có quyền truy cập vào trang quản trị.',
        );
        return;
      }

      login_action(access_token, refresh_token, user);

      console.log('Admin Login Success:', user.email);
    } catch (error: any) {
      console.log('Admin Login Error:', error);
      const message =
        error.response?.data?.message || error.message || 'Đăng nhập thất bại';
      Alert.alert('Lỗi', message);
    } finally {
      set_loading(false);
    }
  };

  return (
    <View className="flex-1 bg-white">
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1 justify-center px-6"
      >
        <View className="items-center mb-8">
          <Text className="text-4xl font-bold text-[#061bff] tracking-widest mb-2">
            NOMADO
          </Text>
          <Text className="text-base text-gray-500">Quản trị hệ thống</Text>
        </View>

        <View className="flex-row bg-gray-100 rounded-xl p-1 mb-8">
          <TouchableOpacity
            className={`flex-1 py-2.5 items-center rounded-lg`}
            onPress={() => navigation.navigate('LoginUser')}
          >
            <Text className={`font-semibold text-gray-400`}>Du khách</Text>
          </TouchableOpacity>

          <TouchableOpacity
            className={`flex-1 py-2.5 items-center rounded-lg bg-white shadow-sm`}
          >
            <Text className={`font-semibold text-[#061bff] `}>Admin</Text>
          </TouchableOpacity>
        </View>

        <View className="mb-6">
          <View className="flex-row items-center border border-gray-200 rounded-xl px-3 h-[52px] mb-4 bg-gray-50">
            <TextInput
              className="flex-1 h-full text-gray-800"
              placeholder="Email của bạn"
              value={email}
              onChangeText={set_email}
              keyboardType="email-address"
              autoCapitalize="none"
              placeholderTextColor="#999"
            />
          </View>

          <View className="flex-row items-center border border-gray-200 rounded-xl px-3 h-[52px] mb-4 bg-gray-50">
            <TextInput
              className="flex-1 h-full text-gray-800"
              placeholder="Mật khẩu"
              value={password}
              onChangeText={set_password}
              secureTextEntry={!show_password}
              placeholderTextColor="#999"
            />
            <TouchableOpacity onPress={() => set_show_password(!show_password)}>
              {/* <Icon
                name={show_password ? 'eye-off-outline' : 'eye-outline'}
                size={20}
                color="#666"
              /> */}
            </TouchableOpacity>
          </View>

          {/* Forgot Password */}
          <TouchableOpacity className="self-end mb-6">
            <Text className="text-[#061bff] font-semibold">Quên mật khẩu?</Text>
          </TouchableOpacity>

          <TouchableOpacity
            className="bg-[#061bff] h-[52px] rounded-xl justify-center items-center shadow-lg shadow-blue-200"
            onPress={handle_login}
          >
            {loading ? (
              <ActivityIndicator color="#FFF" />
            ) : (
              <Text className="text-white font-bold text-lg">
                ĐĂNG NHẬP QUẢN TRỊ
              </Text>
            )}
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
};

export default LoginAdminScreen;
