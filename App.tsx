import './global.css';
import { useEffect, useState } from 'react';
import { NativeModules, View, Text } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import SplashScreen from 'react-native-splash-screen';

import { useAuthStore } from './stores/auth.store';

import BottomTabs from './screens/BottomTabs';
import LoginAdminScreen from './screens/auth/LoginAdminScreen';
import LoginUserScreen from './screens/auth/LoginUserScreen';
import SignUpScreen from './screens/auth/SignUpScreen';
import ForgotPasswordScreen from './screens/auth/ForgotPasswordScreen';
import VerifyOtpScreen from './screens/auth/VerifyOtpScreen';
import ResetPasswordScreen from './screens/auth/ResetPasswordScreen';

import PlaceDetailScreen from './screens/PlaceDetailScreen';
import FoodDetailScreen from './screens/FoodDetailScreen';
import FestivalDetailScreen from './screens/FestivalDetailScreen';
import AccommodationDetailScreen from './screens/AccommodationScreenDetail';

//Admin
import DashboardScreen from './screens/admin/DashboardScreen';

const { MyVadModule } = NativeModules;

const Stack = createNativeStackNavigator();

function AuthStack() {
  return (
    <Stack.Navigator id="auth-stack" screenOptions={{ headerShown: false }}>
      <Stack.Screen name="LoginUser" component={LoginUserScreen} />
      <Stack.Screen name="LoginAdmin" component={LoginAdminScreen} />
      <Stack.Screen name="SignUp" component={SignUpScreen} />
      <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
      <Stack.Screen name="VerifyOtp" component={VerifyOtpScreen} />
      <Stack.Screen name="ResetPassword" component={ResetPasswordScreen} />
    </Stack.Navigator>
  );
}

function UserStack() {
  return (
    <Stack.Navigator id="root">
      <Stack.Screen
        name="Tabs"
        component={BottomTabs}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="PlaceDetail"
        component={PlaceDetailScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="FoodDetail"
        component={FoodDetailScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="FestivalDetail"
        component={FestivalDetailScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="AccommodationDetail"
        component={AccommodationDetailScreen}
        options={{ headerShown: false }}
      />
    </Stack.Navigator>
  );
}

const PlaceholderScreen = ({ route }: any) => (
  <View className="flex-1 justify-center items-center">
    <Text>Màn hình {route.name} đang phát triển</Text>
  </View>
);

function AdminStack() {
  return (
    <Stack.Navigator
      id="admin-stack"
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: '#f9fafb' },
      }}
    >
      <Stack.Screen name="AdminDashboard" component={DashboardScreen} />

      {/* Knowledge */}
      <Stack.Screen
        name="AdminKnowledgeImport"
        component={PlaceholderScreen}
        options={{ headerShown: true, title: 'Import Dữ liệu AI' }}
      />

      {/* CRUD Lists */}
      <Stack.Screen
        name="AdminCityList"
        component={PlaceholderScreen}
        options={{ headerShown: true, title: 'Quản lý Thành phố' }}
      />
      <Stack.Screen
        name="AdminPlaceList"
        component={PlaceholderScreen}
        options={{ headerShown: true, title: 'Quản lý Địa điểm' }}
      />
      <Stack.Screen
        name="AdminFoodList"
        component={PlaceholderScreen}
        options={{ headerShown: true, title: 'Quản lý Ẩm thực' }}
      />
      <Stack.Screen
        name="AdminFestivalList"
        component={PlaceholderScreen}
        options={{ headerShown: true, title: 'Quản lý Lễ hội' }}
      />
      <Stack.Screen
        name="AdminAccommodationList"
        component={PlaceholderScreen}
        options={{ headerShown: true, title: 'Quản lý Lưu trú' }}
      />
    </Stack.Navigator>
  );
}

function App() {
  const isAuthenticated = useAuthStore(state => state.isAuthenticated);
  const userRole = useAuthStore(state => state.user?.role);

  useEffect(() => {
    MyVadModule.startService();
  }, []);

  useEffect(() => {
    SplashScreen.hide();
  }, []);

  const renderStack = () => {
    if (!isAuthenticated) {
      return <AuthStack />;
    }
    if (userRole === 'admin') {
      return <AdminStack />;
    }
    return <UserStack />;
  };

  return <NavigationContainer>{renderStack()}</NavigationContainer>;
}

export default App;
