import Animated, { useAnimatedProps, useSharedValue, withTiming } from 'react-native-reanimated';
import Svg, { Circle } from 'react-native-svg';
import { useEffect } from 'react';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const RADIUS = 90;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export function CircularProgress({ progress }) { // progress = 0 to 1
  const animatedProgress = useSharedValue(0);

  useEffect(() => {
    animatedProgress.value = withTiming(progress, { duration: 800 });
  }, [progress]);

  const animatedProps = useAnimatedProps(() => ({
    strokeDashoffset: CIRCUMFERENCE * (1 - animatedProgress.value),
  }));

  return (
    <Svg width={200} height={200}>
      {/* Background ring */}
      <Circle cx={100} cy={100} r={RADIUS} stroke="#333" strokeWidth={12} fill="none" />
      {/* Progress ring */}
      <AnimatedCircle
        cx={100} cy={100} r={RADIUS}
        stroke="#FFD700"
        strokeWidth={12}
        fill="none"
        strokeDasharray={CIRCUMFERENCE}
        strokeLinecap="round"
        rotation="-90"
        origin="100, 100"
        animatedProps={animatedProps}
      />
    </Svg>
  );
}