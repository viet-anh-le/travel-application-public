import { useEffect, useRef } from 'react';
import { View, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  Easing,
} from 'react-native-reanimated';

interface AudioVisualizerProps {
  isListening: boolean;
  color?: string;
}

const BAR_COUNT = 4;
const BAR_WIDTH = 8;
const BAR_SPACING = 6;

export function AudioVisualizer({
  isListening,
  color = '#2563eb',
}: AudioVisualizerProps) {
  const animations = useRef(
    Array.from({ length: BAR_COUNT }).map(() => useSharedValue(0)),
  ).current;

  useEffect(() => {
    const timers: NodeJS.Timeout[] = [];

    if (isListening) {
      animations.forEach((animation, index) => {
        const timer = setTimeout(() => {
          animation.value = withRepeat(
            withTiming(1, {
              duration: 600,
              easing: Easing.inOut(Easing.ease),
            }),
            -1,
            true,
          );
        }, index * 150); // delay khác nhau cho từng bar
        timers.push(timer);
      });
    } else {
      animations.forEach(animation => {
        animation.value = withTiming(0, {
          duration: 300,
          easing: Easing.inOut(Easing.ease),
        });
      });
    }

    return () => {
      timers.forEach(timer => clearTimeout(timer));
    };
  }, [isListening]);

  return (
    <View style={styles.container}>
      {animations.map((animation, index) => (
        <AnimatedBar key={index} animation={animation} color={color} />
      ))}
    </View>
  );
}

interface AnimatedBarProps {
  animation: any;
  color: string;
  delay: number;
}

function AnimatedBar({ animation, color }: { animation: any; color: string }) {
  const animatedStyle = useAnimatedStyle(() => {
    const minHeight = 20;
    const maxHeight = 80;
    const height = minHeight + animation.value * (maxHeight - minHeight);
    return { height };
  });

  return (
    <Animated.View
      style={[styles.bar, { backgroundColor: color }, animatedStyle]}
    />
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: BAR_SPACING,
    height: 100,
  },
  bar: {
    width: BAR_WIDTH,
    borderRadius: BAR_WIDTH / 2,
  },
});
