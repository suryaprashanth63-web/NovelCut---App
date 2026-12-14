import React, { useEffect, useState } from 'react';
import { Animated, Pressable } from 'react-native';
import type { PressableProps, StyleProp, ViewStyle } from 'react-native';

interface FadeSlideInProps {
  children: React.ReactNode;
  delay?: number;
  distance?: number;
  duration?: number;
  style?: StyleProp<ViewStyle>;
}

/**
 * Smooth entrance animation combining opacity fade and subtle upward translation.
 */
export function FadeSlideIn({
  children,
  delay = 0,
  distance = 14,
  duration = 380,
  style,
}: FadeSlideInProps) {
  const [opacity] = useState(() => new Animated.Value(0));
  const [translateY] = useState(() => new Animated.Value(distance));

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration,
        delay,
        useNativeDriver: true,
      }),
      Animated.spring(translateY, {
        toValue: 0,
        delay,
        friction: 8,
        tension: 65,
        useNativeDriver: true,
      }),
    ]).start();
  }, [delay, duration, opacity, translateY]);

  return (
    <Animated.View style={[style, { opacity, transform: [{ translateY }] }]}>
      {children}
    </Animated.View>
  );
}

interface ScalePressableProps extends Omit<PressableProps, 'style'> {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  containerStyle?: StyleProp<ViewStyle>;
  activeScale?: number;
}

/**
 * Tactile pressable that gently scales down on touch while respecting outer flex layout.
 */
export function ScalePressable({
  children,
  style,
  containerStyle,
  activeScale = 0.97,
  onPressIn,
  onPressOut,
  ...rest
}: ScalePressableProps) {
  const [scale] = useState(() => new Animated.Value(1));

  return (
    <Animated.View style={[containerStyle, { transform: [{ scale }] }]}>
      <Pressable
        {...rest}
        style={style}
        onPressIn={(e) => {
          Animated.spring(scale, {
            toValue: activeScale,
            friction: 7,
            tension: 120,
            useNativeDriver: true,
          }).start();
          onPressIn?.(e);
        }}
        onPressOut={(e) => {
          Animated.spring(scale, {
            toValue: 1,
            friction: 7,
            tension: 120,
            useNativeDriver: true,
          }).start();
          onPressOut?.(e);
        }}
      >
        {children}
      </Pressable>
    </Animated.View>
  );
}
