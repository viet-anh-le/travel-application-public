import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ActivityIndicator,
} from 'react-native';
import {
  GoogleSignin,
  statusCodes,
} from '@react-native-google-signin/google-signin';

// Import Service, Store
import authService from '../../services/auth.service';
import { useAuthStore } from '../../stores/auth.store';

GoogleSignin.configure({
  scopes: ['profile', 'email'],
  webClientId:
    '557649798382-ka9a3gni79epihjfm2eteqllegqqnupk.apps.googleusercontent.com',
  offlineAccess: true,
});

const LoginUserScreen = ({ navigation }: { navigation: any }) => {
  const login_action = useAuthStore(state => state.login);

  const [email, set_email] = useState('');
  const [password, set_password] = useState('');
  const [show_password, set_show_password] = useState(false);
  const [loading, set_loading] = useState(false);

  const handle_login = async () => {
    if (!email || !password) {
      Alert.alert('Lỗi', 'Vui lòng nhập đầy đủ thông tin');
      return;
    }

    set_loading(true);
    try {
      // 1. Gọi AuthService
      const response = await authService.signin({ email, password });
      const { access_token, refresh_token, user } = response.data;

      login_action(access_token, refresh_token, user);

      console.log('Login Success:', user.email);
    } catch (error: any) {
      console.log('Login Error:', error);
      const message = error.message || 'Đăng nhập thất bại';
      Alert.alert('Lỗi', message);
    } finally {
      set_loading(false);
    }
  };

  const handle_google_login = async () => {
    set_loading(true);
    try {
      await GoogleSignin.hasPlayServices();
      try {
        await GoogleSignin.signOut();
      } catch (error) {
        console.log('Chưa đăng nhập hoặc lỗi sign out nhẹ');
      }
      await GoogleSignin.signIn();

      const { accessToken } = await GoogleSignin.getTokens();

      console.log('Google Access Token:', accessToken);

      const response = await authService.signinWithGoogle(accessToken);

      const { access_token, refresh_token, user } = response.data;

      login_action(access_token, refresh_token, user);

      console.log('Google Login Success:', user.email);
    } catch (error: any) {
      if (error.code === statusCodes.SIGN_IN_CANCELLED) {
        console.log('Người dùng hủy đăng nhập');
      } else if (error.code === statusCodes.IN_PROGRESS) {
        console.log('Đang xử lý đăng nhập (người dùng bấm nhiều lần)');
      } else if (error.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
        Alert.alert('Lỗi', 'Google Play Services không khả dụng hoặc quá cũ');
      } else {
        console.log('Google Login Error:', error);
        const message =
          error.response?.data?.message ||
          error.message ||
          'Đăng nhập Google thất bại';
        Alert.alert('Lỗi', message);
      }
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
          <Text className="text-base text-gray-500">
            Lên kế hoạch chuyến đi của bạn
          </Text>
        </View>

        <View className="flex-row bg-gray-100 rounded-xl p-1 mb-8">
          <TouchableOpacity
            className={`flex-1 py-2.5 items-center rounded-lg bg-white shadow-sm`}
          >
            <Text className={`font-semibold text-[#061bff] `}>Du khách</Text>
          </TouchableOpacity>

          <TouchableOpacity
            className={`flex-1 py-2.5 items-center rounded-lg`}
            onPress={() => navigation.navigate('LoginAdmin')}
          >
            <Text className={`font-semibold text-gray-400`}>Admin</Text>
          </TouchableOpacity>
        </View>

        {/* 3. Form Input */}
        <View className="mb-6">
          {/* Email Input */}
          <View className="flex-row items-center border border-gray-200 rounded-xl px-3 h-[52px] mb-4 bg-gray-50">
            {/* <Icon name="email-outline" size={20} color="#666" style={{ marginRight: 10 }} /> */}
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

          {/* Password Input */}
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
            <TouchableOpacity onPress={() => set_show_password(!show_password)}>
              {/* <Icon
                name={show_password ? 'eye-off-outline' : 'eye-outline'}
                size={20}
                color="#666"
              /> */}
            </TouchableOpacity>
          </View>

          {/* Forgot Password */}
          <TouchableOpacity
            className="self-end mb-6"
            onPress={() => navigation.navigate('ForgotPassword')}
          >
            <Text className="text-[#061bff] font-semibold">Quên mật khẩu?</Text>
          </TouchableOpacity>

          {/* Login Button */}
          <TouchableOpacity
            className="bg-[#061bff] h-[52px] rounded-xl justify-center items-center shadow-lg shadow-blue-200"
            onPress={handle_login}
          >
            {loading ? (
              <ActivityIndicator color="#FFF" />
            ) : (
              <Text className="text-white font-bold text-lg">ĐĂNG NHẬP</Text>
            )}
          </TouchableOpacity>
        </View>

        <View className="items-center">
          {/* Divider */}
          <View className="flex-row items-center w-full mb-6">
            <View className="flex-1 h-[1px] bg-gray-200" />
            <Text className="mx-3 text-gray-400 text-xs">hoặc</Text>
            <View className="flex-1 h-[1px] bg-gray-200" />
          </View>

          {/* Google Button */}
          <TouchableOpacity
            className="flex-row items-center justify-center border border-gray-200 rounded-xl h-[52px] w-full mb-6 bg-white"
            onPress={handle_google_login}
          >
            <Image
              source={{
                uri: 'https://cdn-icons-png.flaticon.com/512/300/300221.png',
              }}
              className="w-6 h-6 mr-2.5"
            />
            <Text className="text-gray-700 font-semibold text-[15px]">
              Tiếp tục với Google
            </Text>
          </TouchableOpacity>

          {/* Signup Link */}
          <View className="flex-row">
            <Text className="text-gray-500">Chưa có tài khoản? </Text>
            <TouchableOpacity onPress={() => navigation.navigate('SignUp')}>
              <Text className="text-[#061bff] font-bold">Đăng ký ngay</Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
};

export default LoginUserScreen;
