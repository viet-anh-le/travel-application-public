import { View, Image, Text } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';

export default function ChatMessage({ gradientColors, classname }) {
  return (
    <LinearGradient
      colors={gradientColors || ['white', 'white']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      className="p-5 my-3"
      style={{ borderRadius: 12 }}
    >
      <View className="flex flex-row gap-3 items-center">
        <Image
          source={require('../assets/shiho.jpg')}
          className="w-10 h-10 rounded-full"
        />
        <Text className={`text-xl font-semibold ${classname}`}>You</Text>
      </View>
      <Text className={`mt-3 ${classname}`}>
        Explain quantum computing in simple terms
      </Text>
    </LinearGradient>
  );
}
