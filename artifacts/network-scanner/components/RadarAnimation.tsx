import React, { useEffect, useRef } from "react";
import { Animated, Easing, StyleSheet, View } from "react-native";
import { useColors } from "@/hooks/useColors";

interface RadarAnimationProps {
  isScanning: boolean;
  size?: number;
}

export function RadarAnimation({ isScanning, size = 200 }: RadarAnimationProps) {
  const colors = useColors();
  const rotation = useRef(new Animated.Value(0)).current;
  const ring1 = useRef(new Animated.Value(0)).current;
  const ring2 = useRef(new Animated.Value(0)).current;
  const ring3 = useRef(new Animated.Value(0)).current;
  const rotAnim = useRef<Animated.CompositeAnimation | null>(null);
  const pulseAnim = useRef<Animated.CompositeAnimation | null>(null);

  useEffect(() => {
    if (isScanning) {
      rotAnim.current = Animated.loop(
        Animated.timing(rotation, {
          toValue: 1,
          duration: 2000,
          easing: Easing.linear,
          useNativeDriver: true,
        })
      );
      rotAnim.current.start();

      const createPulse = (anim: Animated.Value, delay: number) =>
        Animated.loop(
          Animated.sequence([
            Animated.delay(delay),
            Animated.timing(anim, {
              toValue: 1,
              duration: 2000,
              easing: Easing.out(Easing.quad),
              useNativeDriver: true,
            }),
            Animated.timing(anim, {
              toValue: 0,
              duration: 0,
              useNativeDriver: true,
            }),
          ])
        );

      pulseAnim.current = Animated.parallel([
        createPulse(ring1, 0),
        createPulse(ring2, 600),
        createPulse(ring3, 1200),
      ]);
      pulseAnim.current.start();
    } else {
      rotAnim.current?.stop();
      pulseAnim.current?.stop();
      rotation.setValue(0);
      ring1.setValue(0);
      ring2.setValue(0);
      ring3.setValue(0);
    }

    return () => {
      rotAnim.current?.stop();
      pulseAnim.current?.stop();
    };
  }, [isScanning, rotation, ring1, ring2, ring3]);

  const spin = rotation.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "360deg"],
  });

  const center = size / 2;
  const maxRadius = size / 2 - 10;

  return (
    <View style={{ width: size, height: size, alignItems: "center", justifyContent: "center" }}>
      {/* Static rings */}
      {[0.3, 0.55, 0.8, 1].map((scale, i) => (
        <View
          key={i}
          style={[
            styles.staticRing,
            {
              width: size * scale,
              height: size * scale,
              borderRadius: (size * scale) / 2,
              borderColor: colors.scanRingDim,
              position: "absolute",
            },
          ]}
        />
      ))}

      {/* Pulse rings */}
      {[ring1, ring2, ring3].map((anim, i) => (
        <Animated.View
          key={i}
          style={{
            position: "absolute",
            width: size,
            height: size,
            borderRadius: size / 2,
            borderWidth: 1.5,
            borderColor: colors.primary,
            opacity: anim.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0.8, 0.3, 0] }),
            transform: [{ scale: anim.interpolate({ inputRange: [0, 1], outputRange: [0.1, 1] }) }],
          }}
        />
      ))}

      {/* Center dot */}
      <View
        style={[
          styles.centerDot,
          {
            backgroundColor: colors.primary,
            shadowColor: colors.primary,
          },
        ]}
      />

      {/* Radar sweep */}
      {isScanning && (
        <Animated.View
          style={{
            position: "absolute",
            width: size,
            height: size,
            borderRadius: size / 2,
            transform: [{ rotate: spin }],
            overflow: "hidden",
          }}
        >
          <View
            style={{
              position: "absolute",
              top: center - 1,
              left: center,
              width: maxRadius,
              height: 2,
              backgroundColor: colors.primary,
              opacity: 0.9,
              borderRadius: 1,
              shadowColor: colors.primary,
              shadowOpacity: 0.8,
              shadowRadius: 8,
              elevation: 5,
            }}
          />
          {/* Sweep gradient trail */}
          <View
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              borderRadius: size / 2,
              overflow: "hidden",
            }}
          />
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  staticRing: {
    borderWidth: 1,
    position: "absolute",
  },
  centerDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    shadowOpacity: 0.8,
    shadowRadius: 8,
    elevation: 4,
  },
});
