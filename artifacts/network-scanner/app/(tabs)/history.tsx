import { Feather } from "@expo/vector-icons";
import React from "react";
import {
  FlatList,
  Platform,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useScanner } from "@/context/ScannerContext";
import { useColors } from "@/hooks/useColors";

export default function HistoryScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { devices } = useScanner();

  const topPad = Platform.OS === "web" ? insets.top + 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 + 84 : insets.bottom + 84;

  const sorted = [...devices].sort((a, b) => b.lastSeen - a.lastSeen);

  const formatDate = (ts: number) =>
    new Date(ts).toLocaleString(undefined, {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: colors.background, paddingTop: topPad },
      ]}
    >
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.foreground }]}>History</Text>
        <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
          Previously discovered devices
        </Text>
      </View>

      <FlatList
        data={sorted}
        keyExtractor={(d) => d.id}
        contentContainerStyle={[
          styles.list,
          { paddingBottom: bottomPad },
        ]}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Feather name="clock" size={40} color={colors.mutedForeground} />
            <Text style={[styles.emptyTitle, { color: colors.foreground }]}>
              No history yet
            </Text>
            <Text
              style={[styles.emptyText, { color: colors.mutedForeground }]}
            >
              Scan your network to start building a device history
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <View
            style={[
              styles.row,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <View
              style={[
                styles.icon,
                {
                  backgroundColor: item.isOnline
                    ? colors.deviceOnline + "22"
                    : colors.secondary,
                },
              ]}
            >
              <Feather
                name={
                  item.isGateway ? "wifi" : item.isSelf ? "smartphone" : "monitor"
                }
                size={18}
                color={item.isOnline ? colors.deviceOnline : colors.mutedForeground}
              />
            </View>
            <View style={styles.rowInfo}>
              <Text
                style={[styles.rowName, { color: colors.foreground }]}
                numberOfLines={1}
              >
                {item.hostname}
              </Text>
              <Text style={[styles.rowIp, { color: colors.primary }]}>
                {item.ip}
              </Text>
              <Text style={[styles.rowMeta, { color: colors.mutedForeground }]}>
                {item.vendor} · Seen {formatDate(item.lastSeen)}
              </Text>
            </View>
            <View
              style={[
                styles.onlineBadge,
                {
                  backgroundColor: item.isOnline
                    ? colors.deviceOnline + "22"
                    : colors.secondary,
                },
              ]}
            >
              <Text
                style={[
                  styles.onlineBadgeText,
                  {
                    color: item.isOnline
                      ? colors.deviceOnline
                      : colors.mutedForeground,
                  },
                ]}
              >
                {item.isOnline ? "Online" : "Offline"}
              </Text>
            </View>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 16,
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
  list: {
    paddingHorizontal: 20,
    gap: 8,
  },
  empty: {
    alignItems: "center",
    paddingTop: 60,
    gap: 12,
  },
  emptyTitle: {
    fontSize: 17,
    fontFamily: "Inter_600SemiBold",
  },
  emptyText: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    paddingHorizontal: 40,
    lineHeight: 20,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    gap: 12,
  },
  icon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  rowInfo: {
    flex: 1,
    gap: 2,
  },
  rowName: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
  },
  rowIp: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  rowMeta: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
  },
  onlineBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  onlineBadgeText: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
  },
});
