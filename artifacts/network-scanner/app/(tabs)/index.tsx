import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import {
  FlatList,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { DeviceCard } from "@/components/DeviceCard";
import { DeviceDetailSheet } from "@/components/DeviceDetailSheet";
import { NetworkInfoCard } from "@/components/NetworkInfoCard";
import { RadarAnimation } from "@/components/RadarAnimation";
import { Device, useScanner } from "@/context/ScannerContext";
import { useColors } from "@/hooks/useColors";

export default function ScanScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const {
    devices,
    networkInfo,
    isScanning,
    scanProgress,
    lastScanTime,
    scanLog,
    startScan,
    stopScan,
    clearDevices,
  } = useScanner();
  const [selectedDevice, setSelectedDevice] = useState<Device | null>(null);
  const [filter, setFilter] = useState<"all" | "online" | "offline">("all");

  const topPad = Platform.OS === "web" ? insets.top + 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : 0;

  const filtered = devices.filter((d) => {
    if (filter === "online") return d.isOnline;
    if (filter === "offline") return !d.isOnline;
    return true;
  });

  const onlineCount = devices.filter((d) => d.isOnline).length;

  const handleScan = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (isScanning) {
      stopScan();
    } else {
      startScan();
    }
  };

  const handleDevicePress = (device: Device) => {
    Haptics.selectionAsync();
    setSelectedDevice(device);
  };

  const formatLastScan = (ts: number | null) => {
    if (!ts) return "Never";
    const diff = Date.now() - ts;
    if (diff < 60000) return "Just now";
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
    return `${Math.floor(diff / 3600000)}h ago`;
  };

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.background,
          paddingTop: topPad,
          paddingBottom: bottomPad,
        },
      ]}
    >
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={[styles.title, { color: colors.foreground }]}>
            Network Scanner
          </Text>
          <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
            Last scan: {formatLastScan(lastScanTime)}
          </Text>
        </View>
        <TouchableOpacity
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            clearDevices();
          }}
          style={[styles.clearBtn, { borderColor: colors.border }]}
        >
          <Feather name="trash-2" size={16} color={colors.mutedForeground} />
        </TouchableOpacity>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(d) => d.id}
        contentContainerStyle={[
          styles.listContent,
          { paddingBottom: 120 + (Platform.OS === "web" ? 34 : insets.bottom) },
        ]}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <>
            {/* Radar */}
            <View style={styles.radarSection}>
              <RadarAnimation isScanning={isScanning} size={180} />
              {isScanning && (
                <>
                  <View style={styles.progressRow}>
                    <View
                      style={[
                        styles.progressBar,
                        { backgroundColor: colors.secondary },
                      ]}
                    >
                      <View
                        style={[
                          styles.progressFill,
                          {
                            backgroundColor: colors.primary,
                            width: `${scanProgress}%`,
                          },
                        ]}
                      />
                    </View>
                    <Text
                      style={[styles.progressText, { color: colors.primary }]}
                    >
                      {Math.round(scanProgress)}%
                    </Text>
                  </View>
                  {scanLog.length > 0 && (
                    <View
                      style={[
                        styles.logBox,
                        {
                          backgroundColor: colors.accent,
                          borderColor: colors.border,
                        },
                      ]}
                    >
                      <ScrollView
                        style={styles.logScroll}
                        showsVerticalScrollIndicator={false}
                        ref={(ref) => {
                          if (ref) ref.scrollToEnd({ animated: false });
                        }}
                      >
                        {scanLog.map((line, i) => (
                          <Text
                            key={i}
                            style={[
                              styles.logLine,
                              {
                                color: line.includes("✓")
                                  ? colors.deviceOnline
                                  : colors.mutedForeground,
                              },
                            ]}
                          >
                            {line}
                          </Text>
                        ))}
                      </ScrollView>
                    </View>
                  )}
                </>
              )}
            </View>

            {/* Network Info */}
            {networkInfo && (
              <NetworkInfoCard
                networkInfo={networkInfo}
                deviceCount={devices.length}
                onlineCount={onlineCount}
              />
            )}

            {/* Filter tabs */}
            {devices.length > 0 && (
              <View
                style={[
                  styles.filterRow,
                  { backgroundColor: colors.secondary, borderColor: colors.border },
                ]}
              >
                {(["all", "online", "offline"] as const).map((f) => (
                  <TouchableOpacity
                    key={f}
                    onPress={() => setFilter(f)}
                    style={[
                      styles.filterBtn,
                      filter === f && { backgroundColor: colors.primary },
                    ]}
                  >
                    <Text
                      style={[
                        styles.filterText,
                        {
                          color:
                            filter === f
                              ? colors.primaryForeground
                              : colors.mutedForeground,
                        },
                      ]}
                    >
                      {f.charAt(0).toUpperCase() + f.slice(1)}
                      {f === "all"
                        ? ` (${devices.length})`
                        : f === "online"
                        ? ` (${onlineCount})`
                        : ` (${devices.length - onlineCount})`}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}

            {/* Section label */}
            {filtered.length > 0 && (
              <Text
                style={[styles.sectionLabel, { color: colors.mutedForeground }]}
              >
                {filtered.length} device{filtered.length !== 1 ? "s" : ""}
              </Text>
            )}
          </>
        }
        ListEmptyComponent={
          !isScanning ? (
            <View style={styles.empty}>
              <Feather name="wifi-off" size={40} color={colors.mutedForeground} />
              <Text style={[styles.emptyTitle, { color: colors.foreground }]}>
                No devices found
              </Text>
              <Text
                style={[styles.emptySubtitle, { color: colors.mutedForeground }]}
              >
                Tap the scan button to discover devices on your network
              </Text>
            </View>
          ) : null
        }
        renderItem={({ item, index }) => (
          <DeviceCard device={item} onPress={handleDevicePress} index={index} />
        )}
      />

      {/* Scan button */}
      <View
        style={[
          styles.scanButtonContainer,
          {
            bottom: Math.max(
              insets.bottom + (Platform.OS === "web" ? 34 : 0),
              Platform.OS === "web" ? 50 : 20
            ),
          },
        ]}
      >
        <TouchableOpacity
          onPress={handleScan}
          style={[
            styles.scanButton,
            {
              backgroundColor: isScanning ? colors.destructive : colors.primary,
              shadowColor: isScanning ? colors.destructive : colors.primary,
            },
          ]}
          activeOpacity={0.85}
        >
          <Feather
            name={isScanning ? "square" : "radio"}
            size={20}
            color={colors.primaryForeground}
          />
          <Text style={[styles.scanButtonText, { color: colors.primaryForeground }]}>
            {isScanning ? "Stop" : "Scan Network"}
          </Text>
        </TouchableOpacity>
      </View>

      <DeviceDetailSheet
        device={selectedDevice}
        onClose={() => setSelectedDevice(null)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 12,
  },
  title: {
    fontSize: 26,
    fontFamily: "Inter_700Bold",
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    marginTop: 2,
  },
  clearBtn: {
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
  },
  listContent: {
    paddingHorizontal: 20,
  },
  radarSection: {
    alignItems: "center",
    paddingVertical: 16,
    gap: 12,
  },
  progressRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    width: "80%",
  },
  progressBar: {
    flex: 1,
    height: 4,
    borderRadius: 2,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 2,
  },
  progressText: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
    width: 36,
    textAlign: "right",
  },
  logBox: {
    width: "90%",
    maxHeight: 120,
    borderRadius: 10,
    borderWidth: 1,
    padding: 10,
  },
  logScroll: {
    maxHeight: 100,
  },
  logLine: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    lineHeight: 18,
    letterSpacing: 0.2,
  },
  filterRow: {
    flexDirection: "row",
    borderRadius: 12,
    padding: 4,
    marginBottom: 12,
    borderWidth: 1,
  },
  filterBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 9,
    alignItems: "center",
  },
  filterText: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
  },
  sectionLabel: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    marginBottom: 8,
    letterSpacing: 0.5,
    textTransform: "uppercase",
  },
  empty: {
    alignItems: "center",
    paddingVertical: 40,
    gap: 12,
  },
  emptyTitle: {
    fontSize: 17,
    fontFamily: "Inter_600SemiBold",
  },
  emptySubtitle: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    lineHeight: 20,
    paddingHorizontal: 30,
  },
  scanButtonContainer: {
    position: "absolute",
    left: 0,
    right: 0,
    alignItems: "center",
  },
  scanButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 50,
    shadowOpacity: 0.5,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 4 },
    elevation: 8,
  },
  scanButtonText: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 0.2,
  },
});
