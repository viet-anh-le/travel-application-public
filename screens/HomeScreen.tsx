import { ScrollView, View, StatusBar } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@react-native-vector-icons/material-icons';
import { Ionicons } from '@react-native-vector-icons/ionicons';

import { HeroSection } from '../components/home/HeroSection';
import { BlogSection } from '../components/home/BlogSection';
import { ExploreSection } from '../components/home/ExploreSection';
import { TripSection } from '../components/home/TripSection';

export default function HomeScreen({ navigation }: { navigation: any }) {
  const explore_info = [
    {
      title: 'Khám Phá Việt Nam',
      description: 'Từ núi rừng hùng vĩ đến những bãi biển trong xanh...',
      icon: <MaterialIcons name="explore" size={24} color="white" />,
    },
    {
      title: 'Ẩm Thực Địa Phương',
      description: 'Thưởng thức tinh hoa ẩm thực Việt Nam...',
      icon: <Ionicons name="restaurant" size={24} color="white" />,
    },
    {
      title: 'Lễ Hội & Văn Hóa',
      description: 'Đắm chìm trong không khí rộn ràng...',
      icon: <MaterialIcons name="festival" size={24} color="white" />,
    },
    {
      title: 'Nơi Lưu Trú',
      description: 'Từ homestay mộc mạc đến resort cao cấp...',
      icon: <Ionicons name="bed" size={24} color="white" />,
    },
  ];

  return (
    <SafeAreaView className="flex-1 bg-white" edges={['top']}>
      <StatusBar barStyle="dark-content" backgroundColor="white" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 20 }}
      >
        <HeroSection />

        <View className="mt-8">
          <BlogSection navigation={navigation} />
        </View>

        <ExploreSection exploreInfo={explore_info} />

        <TripSection />
      </ScrollView>
    </SafeAreaView>
  );
}
