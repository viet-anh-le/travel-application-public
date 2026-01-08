import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
// import Icon from 'react-native-vector-icons/MaterialCommunityIcons'; // Bỏ comment nếu đã cài icon

import authService from '../../services/auth.service';

const SignUpScreen = ({ navigation }: { navigation: any }) => {
  const [full_name, set_full_name] = useState('');
  const [email, set_email] = useState('');
  const [password, set_password] = useState('');
  const [confirm_password, set_confirm_password] = useState('');
  const [show_password, set_show_password] = useState(false);
  const [loading, set_loading] = useState(false);

  const handle_signup = async () => {
    if (!full_name || !email || !password) {
      Alert.alert('Lỗi', 'Vui lòng điền đủ thông tin');
      return;
    }
    if (password !== confirm_password) {
      Alert.alert('Lỗi', 'Mật khẩu không khớp');
      return;
    }

    set_loading(true);
    try {
      // Gọi API Signup
      await authService.signup({
        full_name: full_name,
        email,
        password,
      });

      Alert.alert('Thành công', 'Đăng ký thành công. Vui lòng đăng nhập.');
      navigation.navigate('LoginUser');
    } catch (error: any) {
      const msg = error.message || 'Đăng ký thất bại';
      Alert.alert('Lỗi', msg);
    } finally {
      set_loading(false);
    }
  };

  return (
    <View className="flex-1 bg-white">
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1"
      >
        <ScrollView
          contentContainerStyle={{ flexGrow: 1, justifyContent: 'center' }}
          className="px-6"
          showsVerticalScrollIndicator={false}
        >
          <View className="items-center mb-10">
            <Text className="text-3xl font-bold text-[#061bff] mb-2">
              Tạo tài khoản
            </Text>
            <Text className="text-gray-500 text-center">
              Tham gia cộng đồng Nomado và bắt đầu chuyến hành trình của bạn
            </Text>
          </View>

          <View className="mb-6">
            <View className="flex-row items-center border border-gray-200 rounded-xl px-3 h-[52px] mb-4 bg-gray-50">
              {/* <Icon name="account-outline" size={20} color="#666" style={{ marginRight: 10 }} /> */}
              <TextInput
                className="flex-1 h-full text-gray-800"
                placeholder="Họ và tên"
                value={full_name}
                onChangeText={set_full_name}
                placeholderTextColor="#999"
              />
            </View>

            <View className="flex-row items-center border border-gray-200 rounded-xl px-3 h-[52px] mb-4 bg-gray-50">
              {/* <Icon name="email-outline" size={20} color="#666" style={{ marginRight: 10 }} /> */}
              <TextInput
                className="flex-1 h-full text-gray-800"
                placeholder="Email"
                value={email}
                onChangeText={set_email}
                keyboardType="email-address"
                autoCapitalize="none"
                placeholderTextColor="#999"
              />
            </View>

            <View className="flex-row items-center border border-gray-200 rounded-xl px-3 h-[52px] mb-4 bg-gray-50">
              {/* <Icon name="lock-outline" size={20} color="#666" style={{ marginRight: 10 }} /> */}
              <TextInput
                className="flex-1 h-full text-gray-800"
                placeholder="Mật khẩu"
                value={password}
                onChangeText={set_password}
                secureTextEntry={!show_password}
                placeholderTextColor="#999"
              />
              <TouchableOpacity
                onPress={() => set_show_password(!show_password)}
              >
                {/* Icon mắt */}
                <Text className="text-gray-400 text-xs">
                  {show_password ? 'Ẩn' : 'Hiện'}
                </Text>
              </TouchableOpacity>
            </View>

            {/* Confirm Password */}
            <View className="flex-row items-center border border-gray-200 rounded-xl px-3 h-[52px] mb-8 bg-gray-50">
              {/* <Icon name="lock-check-outline" size={20} color="#666" style={{ marginRight: 10 }} /> */}
              <TextInput
                className="flex-1 h-full text-gray-800"
                placeholder="Nhập lại mật khẩu"
                value={confirm_password}
                onChangeText={set_confirm_password}
                secureTextEntry={!show_password}
                placeholderTextColor="#999"
              />
            </View>

            {/* Signup Button */}
            <TouchableOpacity
              className="bg-[#061bff] h-[52px] rounded-xl justify-center items-center shadow-lg shadow-blue-200 mb-6"
              onPress={handle_signup}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#FFF" />
              ) : (
                <Text className="text-white font-bold text-lg">ĐĂNG KÝ</Text>
              )}
            </TouchableOpacity>

            {/* 3. Footer Link */}
            <View className="flex-row justify-center">
              <Text className="text-gray-500">Đã có tài khoản? </Text>
              <TouchableOpacity
                onPress={() => navigation.navigate('LoginUser')}
              >
                <Text className="text-[#061bff] font-bold">Đăng nhập ngay</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
};

export default SignUpScreen;
