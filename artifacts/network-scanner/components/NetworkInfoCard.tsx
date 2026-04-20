import { Feather } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { useColors } from "@/hooks/useColors";
import { NetworkInfo } from "@/context/ScannerContext";

interface NetworkInfoCardProps {
  networkInfo: NetworkInfo;
  deviceCount: number;
  onlineCount: number;
}

export function NetworkInfoCard({
  networkInfo,
  deviceCount,
  onlineCount,
}: NetworkInfoCardProps) {
  const colors = useColors();

  const infoItems = [
    { label: "My IP", value: networkInfo.ipAddress, icon: "smartphone" as const },
    { label: "Gateway", value: networkInfo.gateway, icon: "wifi" as const },
    { label: "Subnet", value: networkInfo.subnet, icon: "layers" as const },
  ];

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: colors.card, borderColor: colors.border },
      ]}
    >
      <View style={styles.header}>
        <View style={styles.statusRow}>
          <View
            style={[
              styles.statusDot,
              {
                backgroundColor: networkInfo.isConnected
                  ? colors.deviceOnline
                  : colors.deviceOffline,
                shadowColor: networkInfo.isConnected
                  ? colors.deviceOnline
                  : "transparent",
              },
            ]}
          />
          <Text style={[styles.statusText, { color: colors.foreground }]}>
            {networkInfo.isConnected ? "Connected" : "Offline"}
          </Text>
        </View>
        <View style={styles.counters}>
          <View style={[styles.counterBadge, { backgroundColor: colors.primary + "22" }]}>
            <Text style={[styles.counterNumber, { color: colors.primary }]}>
              {deviceCount}
            </Text>
            <Text style={[styles.counterLabel, { color: colors.primary }]}>
              found
            </Text>
          </View>
          <View
            style={[
              styles.counterBadge,
              { backgroundColor: colors.deviceOnline + "22" },
            ]}
          >
            <Text
              style={[styles.counterNumber, { color: colors.deviceOnline }]}
            >
              {onlineCount}
            </Text>
            <Text
              style={[styles.counterLabel, { color: colors.deviceOnline }]}
            >
              online
            </Text>
          </View>
        </View>
      </View>

      <View style={[styles.divider, { backgroundColor: colors.border }]} />

      <View style={styles.infoGrid}>
        {infoItems.map((item) => (
          <View key={item.label} style={styles.infoItem}>
            <Feather
              name={item.icon}
              size={12}
              color={colors.mutedForeground}
              style={styles.infoIcon}
            />
            <Text style={[styles.infoLabel, { color: colors.mutedForeground }]}>
              {item.label}
            </Text>
            <Text
              style={[styles.infoValue, { color: colors.foreground }]}
              numberOfLines={1}
            >
              {item.value}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    marginBottom: 16,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  statusRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    shadowOpacity: 0.7,
    shadowRadius: 4,
    elevation: 3,
  },
  statusText: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
  },
  counters: {
    flexDirection: "row",
    gap: 8,
  },
  counterBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
    alignItems: "center",
  },
  counterNumber: {
    fontSize: 18,
    fontFamily: "Inter_700Bold",
  },
  counterLabel: {
    fontSize: 10,
    fontFamily: "Inter_400Regular",
    letterSpacing: 0.5,
  },
  divider: {
    height: 1,
    marginVertical: 12,
  },
  infoGrid: {
    gap: 6,
  },
  infoItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  infoIcon: {
    width: 14,
  },
  infoLabel: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    width: 56,
  },
  infoValue: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    flex: 1,
  },
});
