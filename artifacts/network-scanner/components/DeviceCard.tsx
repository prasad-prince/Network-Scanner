import { Feather } from "@expo/vector-icons";
import React, { useRef } from "react";
import {
  Animated,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useColors } from "@/hooks/useColors";
import { Device } from "@/context/ScannerContext";

interface DeviceCardProps {
  device: Device;
  onPress: (device: Device) => void;
  index: number;
}

function getDeviceIcon(device: Device): keyof typeof Feather.glyphMap {
  if (device.isGateway) return "wifi";
  if (device.isSelf) return "smartphone";
  const vendor = device.vendor.toLowerCase();
  if (vendor.includes("apple")) return "smartphone";
  if (vendor.includes("samsung") || vendor.includes("xiaomi") || vendor.includes("oneplus")) return "smartphone";
  if (vendor.includes("google")) return "chrome";
  if (vendor.includes("amazon")) return "speaker";
  if (vendor.includes("roku")) return "tv";
  if (vendor.includes("hp") || vendor.includes("epson")) return "printer";
  if (vendor.includes("sony") || vendor.includes("lg")) return "tv";
  return "monitor";
}

export function DeviceCard({ device, onPress, index }: DeviceCardProps) {
  const colors = useColors();
  const scale = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scale, {
      toValue: 0.97,
      useNativeDriver: true,
      speed: 20,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scale, {
      toValue: 1,
      useNativeDriver: true,
      speed: 20,
    }).start();
  };

  const timeSince = (ts: number) => {
    const diff = Date.now() - ts;
    if (diff < 60000) return "just now";
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
    return `${Math.floor(diff / 86400000)}d ago`;
  };

  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      <TouchableOpacity
        onPress={() => onPress(device)}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        activeOpacity={1}
        style={[
          styles.card,
          {
            backgroundColor: colors.card,
            borderColor: device.isSelf
              ? colors.primary + "44"
              : device.isGateway
              ? colors.warning + "44"
              : colors.border,
            borderWidth: device.isSelf || device.isGateway ? 1.5 : 1,
          },
        ]}
      >
        <View
          style={[
            styles.iconContainer,
            {
              backgroundColor: device.isGateway
                ? colors.warning + "22"
                : device.isSelf
                ? colors.primary + "22"
                : colors.secondary,
            },
          ]}
        >
          <Feather
            name={getDeviceIcon(device)}
            size={20}
            color={
              device.isGateway
                ? colors.warning
                : device.isSelf
                ? colors.primary
                : colors.mutedForeground
            }
          />
        </View>

        <View style={styles.info}>
          <View style={styles.topRow}>
            <Text
              style={[styles.hostname, { color: colors.foreground }]}
              numberOfLines={1}
            >
              {device.hostname}
            </Text>
            {(device.isGateway || device.isSelf) && (
              <View
                style={[
                  styles.badge,
                  {
                    backgroundColor: device.isGateway
                      ? colors.warning + "33"
                      : colors.primary + "33",
                  },
                ]}
              >
                <Text
                  style={[
                    styles.badgeText,
                    {
                      color: device.isGateway ? colors.warning : colors.primary,
                    },
                  ]}
                >
                  {device.isGateway ? "Gateway" : "This Device"}
                </Text>
              </View>
            )}
          </View>

          <Text style={[styles.ip, { color: colors.primary }]}>{device.ip}</Text>

          <View style={styles.metaRow}>
            <Text style={[styles.meta, { color: colors.mutedForeground }]}>
              {device.vendor}
            </Text>
            <Text style={[styles.metaDot, { color: colors.mutedForeground }]}>
              ·
            </Text>
            <Text style={[styles.meta, { color: colors.mutedForeground }]}>
              {timeSince(device.lastSeen)}
            </Text>
            {device.responseTime > 0 && (
              <>
                <Text
                  style={[styles.metaDot, { color: colors.mutedForeground }]}
                >
                  ·
                </Text>
                <Text style={[styles.meta, { color: colors.mutedForeground }]}>
                  {device.responseTime}ms
                </Text>
              </>
            )}
          </View>
        </View>

        <View
          style={[
            styles.statusDot,
            {
              backgroundColor: device.isOnline
                ? colors.deviceOnline
                : colors.deviceOffline,
              shadowColor: device.isOnline ? colors.deviceOnline : "transparent",
            },
          ]}
        />
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    borderRadius: 14,
    marginBottom: 8,
    gap: 12,
  },
  iconContainer: {
    width: 42,
    height: 42,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  info: {
    flex: 1,
    gap: 2,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  hostname: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
    flex: 1,
  },
  badge: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
  },
  badgeText: {
    fontSize: 10,
    fontFamily: "Inter_600SemiBold",
  },
  ip: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    letterSpacing: 0.5,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 1,
  },
  meta: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
  },
  metaDot: {
    fontSize: 11,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    shadowOpacity: 0.7,
    shadowRadius: 4,
    elevation: 3,
    flexShrink: 0,
  },
});
