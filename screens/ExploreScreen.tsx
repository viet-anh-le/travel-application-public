import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  TextInput,
  Image,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import { useNavigation, useRoute } from '@react-navigation/native';

import exploreService from '../services/explore.service';
import cityService from '../services/city.service';
import { ExploreItem, CityShort } from '../types/explore.type';

const TABS = [
  { id: 'place', label: 'Địa điểm', icon: 'map-outline' },
  { id: 'food', label: 'Ẩm thực', icon: 'restaurant-outline' },
  { id: 'festival', label: 'Lễ hội', icon: 'bonfire-outline' },
  { id: 'accommodation', label: 'Lưu trú', icon: 'bed-outline' },
];

export default function ExploreScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const [activeTab, setActiveTab] = useState('place');
  const [selectedCityId, setSelectedCityId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const { initialTab, initialSearch } = route.params || {};

  const [data, setData] = useState<ExploreItem[]>([]);
  const [cities, setCities] = useState<CityShort[]>([]);

  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const pageRef = React.useRef(1);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);

  const activeTabRef = React.useRef(activeTab);
  const loadingRef = React.useRef(false);

  const renderFooter = () => {
    if (!loadingMore) return <View className="h-10" />;

    return (
      <View className="py-6 items-center justify-center">
        <ActivityIndicator size="small" color="#2563EB" />
        <Text className="text-gray-400 text-xs mt-2">Đang tải thêm...</Text>
      </View>
    );
  };

  useEffect(() => {
    activeTabRef.current = activeTab;
  }, [activeTab]);

  const getPlaceholderImage = (type: string) => {
    switch (type) {
      case 'food':
        return require('../assets/default-food.jpg');
      case 'accommodation':
        return require('../assets/default-hotel.jpg');
      case 'festival':
        return require('../assets/default-festival.jpg');
      default:
        return require('../assets/default-place.jpg');
    }
  };

  useEffect(() => {
    const fetchCities = async () => {
      try {
        const res = await cityService.getCities({ limit: 3 });
        if (res.data?.docs) {
          const mappedCities = res.data.docs.map((c: any) => ({
            _id: c._id || c.id,
            name: c.name,
            country: c.country,
          }));
          setCities(mappedCities);
        }
      } catch (e) {
        console.error('Failed to load cities', e);
      }
    };
    fetchCities();
  }, []);

  useEffect(() => {
    if (initialTab) {
      setActiveTab(initialTab);
    }
    if (initialSearch) {
      setSearchQuery(initialSearch);
    }
  }, [initialTab, initialSearch]);

  const fetchData = useCallback(
    async (isLoadMore = false) => {
      if (loadingRef.current) return;
      if (isLoadMore && !hasMore) return;

      loadingRef.current = true;
      const currentPageToFetch = isLoadMore ? pageRef.current + 1 : 1;
      if (isLoadMore) setLoadingMore(true);
      else setLoading(true);
      const currentTabRequest = activeTabRef.current;
      try {
        const params: any = {
          limit: 6,
          page: currentPageToFetch,
          search: searchQuery,
        };

        if (selectedCityId) {
          params.city_id = selectedCityId;
        }

        let res;
        switch (currentTabRequest) {
          case 'food':
            res = await exploreService.getFoods(params);
            break;
          case 'festival':
            res = await exploreService.getFestivals(params);
            break;
          case 'accommodation':
            res = await exploreService.getAccommodations(params);
            break;
          case 'place':
          default:
            res = await exploreService.getPlaces(params);
            break;
        }

        if (currentTabRequest !== activeTabRef.current) {
          return;
        }

        const newDocs = res.data?.docs || [];
        setData(prev => (isLoadMore ? [...prev, ...newDocs] : newDocs));
        const isHasMore = newDocs.length >= 6;
        setHasMore(isHasMore);

        if (newDocs.length > 0) {
          pageRef.current = currentPageToFetch;
          setPage(currentPageToFetch);
        }
      } catch (error) {
        console.error('Explore fetch error:', error);
        setData([]);
      } finally {
        if (currentTabRequest === activeTabRef.current) {
          setLoading(false);
          setLoadingMore(false);
          setRefreshing(false);
          loadingRef.current = false;
        } else {
          loadingRef.current = false;
        }
      }
    },
    [selectedCityId, searchQuery, hasMore, loadingMore],
  );

  useEffect(() => {
    setData([]);
    pageRef.current = 1;
    setPage(1);
    setHasMore(true);
    loadingRef.current = false;
    fetchData(false);
  }, [activeTab, selectedCityId, searchQuery]);

  const handleSearchSubmit = () => {
    setData([]);
    setPage(1);
    setHasMore(true);
    fetchData(false);
  };

  const handlePressItem = (item: ExploreItem) => {
    switch (activeTab) {
      case 'place':
        navigation.navigate('PlaceDetail', {
          placeId: item.id,
          placeName: item.name,
        });
        break;

      case 'food':
        navigation.navigate('FoodDetail', { foodId: item.id });
        break;

      case 'festival':
        navigation.navigate('FestivalDetail', { festivalId: item.id });
        break;

      case 'accommodation':
        console.log('Navigate to Accommodation Detail:', item.id);
        navigation.navigate('AccommodationDetail', {
          accommodationId: item.id,
        });
        break;

      default:
        break;
    }
  };

  const renderCityFilter = () => (
    <View className="mb-4">
      <FlatList
        initialNumToRender={6}
        maxToRenderPerBatch={4}
        windowSize={5}
        removeClippedSubviews={true}
        getItemLayout={(data, index) => ({
          length: 320,
          offset: 320 * index,
          index,
        })}
        horizontal
        showsHorizontalScrollIndicator={false}
        data={[{ _id: 'all', name: 'Tất cả', country: '' }, ...cities]}
        keyExtractor={item => item._id}
        contentContainerStyle={{ paddingHorizontal: 16 }}
        renderItem={({ item }) => {
          const isSelected =
            selectedCityId === (item._id === 'all' ? null : item._id);
          return (
            <TouchableOpacity
              onPress={() =>
                setSelectedCityId(item._id === 'all' ? null : item._id)
              }
              className={`mr-3 px-4 py-2 rounded-full border ${
                isSelected
                  ? 'bg-blue-600 border-blue-600'
                  : 'bg-white border-gray-200'
              }`}
            >
              <Text
                className={`font-medium ${
                  isSelected ? 'text-white' : 'text-gray-600'
                }`}
              >
                {item.name}
              </Text>
            </TouchableOpacity>
          );
        }}
      />
    </View>
  );

  const renderTabs = () => (
    <View className="flex-row justify-around border-b border-gray-100 bg-white mb-2 pb-2 px-2">
      {TABS.map(tab => {
        const isActive = activeTab === tab.id;
        return (
          <TouchableOpacity
            key={tab.id}
            onPress={() => setActiveTab(tab.id)}
            className={`items-center px-2 py-2 border-b-2 ${
              isActive ? 'border-blue-600' : 'border-transparent'
            }`}
          >
            <Ionicons
              name={tab.icon as any}
              size={24}
              color={isActive ? '#2563EB' : '#9CA3AF'}
            />
            <Text
              className={`text-xs mt-1 ${
                isActive ? 'text-blue-600 font-bold' : 'text-gray-400'
              }`}
            >
              {tab.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );

  const renderCard = ({ item }: { item: ExploreItem }) => {
    const rawImage = item.image_urls?.[0] || getPlaceholderImage(activeTab);
    let imageSource;
    if (typeof rawImage === 'number') {
      imageSource = rawImage;
    } else {
      imageSource = {
        uri: rawImage,
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          Accept:
            'image/avif,image/webp,image/apng,image/svg+xml,image/*,*/*;q=0.8',
        },
      };
    }

    let subInfo = item.city?.name || 'Vietnam';
    let icon = 'location-outline';

    if (activeTab === 'food') {
      const f = item as any;
      if (f.price_range) subInfo = f.price_range;
      icon = 'cash-outline';
    } else if (activeTab === 'accommodation') {
      icon = 'star';
      subInfo = '4.5 (200)';
    }

    return (
      <TouchableOpacity
        className="flex-1 m-2 bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden"
        onPress={() => handlePressItem(item)}
      >
        <View className="h-80 bg-gray-200 relative">
          <Image
            source={imageSource}
            className="w-full h-full"
            resizeMode="cover"
          />
          <View className="absolute top-2 right-2 bg-black/50 px-2 py-1 rounded">
            <Text className="text-white text-[10px] font-bold uppercase">
              {activeTab}
            </Text>
          </View>
        </View>

        <View className="p-3">
          <Text className="font-bold text-gray-800 text-base" numberOfLines={1}>
            {item.name}
          </Text>

          <View className="flex-row items-center mt-1">
            <Ionicons name={icon as any} size={12} color="#6B7280" />
            <Text className="text-gray-500 text-xs ml-1" numberOfLines={1}>
              {subInfo}
            </Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-50" edges={['top']}>
      <View className="px-4 py-3 bg-white border-b border-gray-100">
        <View className="flex-row items-center bg-gray-100 rounded-xl px-3 h-12">
          <Ionicons name="search" size={20} color="gray" />
          <TextInput
            placeholder="Tìm kiếm địa điểm, món ăn..."
            className="flex-1 ml-2 text-base"
            value={searchQuery}
            onChangeText={setSearchQuery}
            onSubmitEditing={handleSearchSubmit}
            returnKeyType="search"
          />
        </View>
      </View>

      <View className="flex-1">
        <View className="bg-white pt-4 pb-2">
          {renderCityFilter()}
          {renderTabs()}
        </View>

        {loading && !refreshing ? (
          <View className="flex-1 justify-center items-center">
            <ActivityIndicator size="large" color="#2563EB" />
          </View>
        ) : (
          <FlatList
            initialNumToRender={6}
            maxToRenderPerBatch={4}
            windowSize={5}
            removeClippedSubviews={true}
            getItemLayout={(data, index) => ({
              length: 320,
              offset: 320 * index,
              index,
            })}
            data={data}
            keyExtractor={item => item.id}
            renderItem={renderCard}
            numColumns={2}
            onEndReached={() => fetchData(true)}
            onEndReachedThreshold={0.5}
            ListFooterComponent={renderFooter}
            contentContainerStyle={{ padding: 8 }}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={() => {
                  setRefreshing(true);
                  fetchData(false);
                }}
              />
            }
            ListEmptyComponent={
              <View className="items-center py-10">
                <Ionicons name="file-tray-outline" size={48} color="#D1D5DB" />
                <Text className="text-gray-400 mt-2">
                  Không tìm thấy dữ liệu
                </Text>
              </View>
            }
          />
        )}
      </View>
    </SafeAreaView>
  );
}
