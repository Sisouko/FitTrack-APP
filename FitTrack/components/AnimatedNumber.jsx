import { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedProps,
  withTiming,
  Easing,
} from 'react-native-reanimated';

export function AnimatedNumber({
  value = 0,
  duration = 600,
  decimals = 0,
  style,
  prefix = '',
  suffix = '',
}) {
  const animatedValue = useSharedValue(0);

  useEffect(() => {
    animatedValue.value = withTiming(value, {
      duration,
      easing: Easing.out(Easing.cubic),
    });
  }, [value, duration]);

  const animatedProps = useAnimatedProps(() => {
    const fixed = animatedValue.value.toFixed(decimals);
    return {
      text: `${prefix}${fixed}${suffix}`,
    };
  });

  return <Animated.Text style={[styles.default, style]} animatedProps={animatedProps} />;
}

const styles = StyleSheet.create({
  default: {
    fontSize: 32,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
