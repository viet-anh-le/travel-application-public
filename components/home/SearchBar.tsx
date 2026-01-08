import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert } from 'react-native';
import { MaterialIcons } from '@react-native-vector-icons/material-icons';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import { FontAwesome } from '@react-native-vector-icons/fontawesome';
import { Feather } from '@react-native-vector-icons/feather';
import { useNavigation } from '@react-navigation/native';

type SearchInputRowProps = {
  icon: React.ReactNode;
  title: string;
  placeholder: string;
  is_last?: boolean;
  value: string;
  onChangeText: (text: string) => void;
  onSubmit?: () => void;
};

const SearchInputRow = ({
  icon,
  title,
  placeholder,
  is_last,
  value,
  onChangeText,
  onSubmit,
}: SearchInputRowProps) => {
  return (
    <View
      className={`flex-row items-center py-3 ${
        !is_last ? 'border-b border-gray-100' : ''
      }`}
    >
      <View className="w-12 h-12 rounded-full justify-center items-center mr-4 bg-gray-50">
        {icon}
      </View>

      <View className="flex-1">
        <Text className="text-gray-900 font-bold text-base mb-0.5">
          {title}
        </Text>
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor="#9CA3AF"
          className="p-0 text-sm text-gray-900 h-6 leading-4 font-medium"
          style={{ paddingVertical: 0 }}
          onSubmitEditing={onSubmit}
          returnKeyType="search"
        />
      </View>
    </View>
  );
};

export const SearchBar = () => {
  const navigation = useNavigation<any>();

  const [locationQuery, setLocationQuery] = useState('');
  const [foodQuery, setFoodQuery] = useState('');
  const [hotelQuery, setHotelQuery] = useState('');

  const handleSearch = () => {
    const hasHotel = hotelQuery.trim().length > 0;
    const hasFood = foodQuery.trim().length > 0;
    const hasLocation = locationQuery.trim().length > 0;

    if (!hasHotel && !hasFood && !hasLocation) {
      navigation.navigate('ExploreTab');
      return;
    }

    let targetTab = 'place';
    let searchQuery = '';

    if (hasHotel) {
      targetTab = 'accommodation';
      searchQuery = hotelQuery;
    } else if (hasFood) {
      targetTab = 'food';
      searchQuery = foodQuery;
    } else {
      targetTab = 'place';
      searchQuery = locationQuery;
    }

    navigation.navigate('ExploreTab', {
      initialTab: targetTab,
      initialSearch: searchQuery,
      locationContext: locationQuery,
    });
  };

  return (
    <View className="mx-5 bg-white rounded-3xl p-4 shadow-lg shadow-blue-200/50 elevation-5">
      <SearchInputRow
        title="Địa điểm"
        placeholder="Hà Nội, Đà Nẵng..."
        value={locationQuery}
        onChangeText={setLocationQuery}
        icon={
          <View className="w-12 h-12 rounded-full bg-blue-100 justify-center items-center">
            <MaterialIcons name="place" size={20} color="#2563EB" />
          </View>
        }
      />

      <SearchInputRow
        title="Món ăn"
        placeholder="Phở, Bún chả..."
        value={foodQuery}
        onChangeText={setFoodQuery}
        icon={
          <View className="w-12 h-12 rounded-full bg-orange-100 justify-center items-center">
            <Ionicons name="fast-food" size={20} color="#EA580C" />
          </View>
        }
      />

      <SearchInputRow
        title="Khách sạn"
        placeholder="Metropole, Hilton..."
        is_last={true}
        value={hotelQuery}
        onChangeText={setHotelQuery}
        onSubmit={handleSearch}
        icon={
          <View className="w-12 h-12 rounded-full bg-green-100 justify-center items-center">
            <FontAwesome name="hotel" size={18} color="#16A34A" />
          </View>
        }
      />

      <TouchableOpacity
        activeOpacity={0.8}
        onPress={handleSearch}
        className="mt-4 bg-blue-600 rounded-full flex-row items-center justify-between p-2 pl-6 shadow-md shadow-blue-400"
      >
        <Text className="text-white font-bold text-base">
          Tìm cuộc phiêu lưu
        </Text>

        <View className="bg-white rounded-full w-10 h-10 justify-center items-center">
          <Feather name="search" size={20} color="black" />
        </View>
      </TouchableOpacity>
    </View>
  );
};
