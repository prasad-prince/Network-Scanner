import { Feather } from "@expo/vector-icons";
import React from "react";
import {
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";
import { Device } from "@/context/ScannerContext";

interface DeviceDetailSheetProps {
  device: Device | null;
  onClose: () => void;
}

function DetailRow({
  label,
  value,
  icon,
  color,
}: {
  label: string;
  value: string;
  icon: keyof typeof Feather.glyphMap;
  color?: string;
}) {
  const colors = useColors();
  return (
    <View
      style={[styles.detailRow, { borderBottomColor: colors.border }]}
    >
      <View style={styles.detailLeft}>
        <Feather
          name={icon}
          size={14}
          color={colors.mutedForeground}
        />
        <Text style={[styles.detailLabel, { color: colors.mutedForeground }]}>
          {label}
        </Text>
      </View>
      <Text
        style={[styles.detailValue, { color: color ?? colors.foreground }]}
        selectable
      >
        {value}
      </Text>
    </View>
  );
}

export function DeviceDetailSheet({ device, onClose }: DeviceDetailSheetProps) {
  const colors = useColors();
  const insets = useSafeAreaInsets();

  if (!device) return null;

  const formatDate = (ts: number) =>
    new Date(ts).toLocaleString(undefined, {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

  return (
    <Modal
      visible={!!device}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <TouchableOpacity style={styles.backdrop} onPress={onClose} />
        <View
          style={[
            styles.sheet,
            {
              backgroundColor: colors.card,
              paddingBottom: Math.max(insets.bottom, 20),
            },
          ]}
        >
          <View style={[styles.handle, { backgroundColor: colors.border }]} />

          <View style={styles.sheetHeader}>
            <View style={styles.titleRow}>
              <View
                style={[
                  styles.deviceIcon,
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
                  name={device.isGateway ? "wifi" : device.isSelf ? "smartphone" : "monitor"}
                  size={24}
                  color={
                    device.isGateway
                      ? colors.warning
                      : device.isSelf
                      ? colors.primary
                      : colors.mutedForeground
                  }
                />
              </View>
              <View style={styles.titleInfo}>
                <Text style={[styles.deviceName, { color: colors.foreground }]}>
                  {device.hostname}
                </Text>
                <View style={styles.statusRow}>
                  <View
                    style={[
                      styles.statusDot,
                      {
                        backgroundColor: device.isOnline
                          ? colors.deviceOnline
                          : colors.deviceOffline,
                      },
                    ]}
                  />
                  <Text
                    style={[
                      styles.statusText,
                      {
                        color: device.isOnline
                          ? colors.deviceOnline
                          : colors.deviceOffline,
                      },
                    ]}
                  >
                    {device.isOnline ? "Online" : "Offline"}
                  </Text>
                </View>
              </View>
              <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
                <Feather name="x" size={20} color={colors.mutedForeground} />
              </TouchableOpacity>
            </View>
          </View>

          <ScrollView
            style={styles.detailsScroll}
            showsVerticalScrollIndicator={false}
          >
            <View
              style={[
                styles.detailsCard,
                { backgroundColor: colors.background, borderColor: colors.border },
              ]}
            >
              <DetailRow
                label="IP Address"
                value={device.ip}
                icon="globe"
                color={colors.primary}
              />
              <DetailRow
                label="MAC Address"
                value={device.mac}
                icon="hash"
              />
              <DetailRow label="Vendor" value={device.vendor} icon="cpu" />
              <DetailRow
                label="Response"
                value={
                  device.responseTime === 0
                    ? "Local"
                    : `${device.responseTime}ms`
                }
                icon="zap"
                color={
                  device.responseTime < 10
                    ? colors.deviceOnline
                    : device.responseTime < 50
                    ? colors.warning
                    : colors.deviceOffline
                }
              />
              <DetailRow
                label="First Seen"
                value={formatDate(device.firstSeen)}
                icon="clock"
              />
              <DetailRow
                label="Last Seen"
                value={formatDate(device.lastSeen)}
                icon="activity"
              />
              {device.isGateway && (
                <DetailRow
                  label="Role"
                  value="Network Gateway"
                  icon="wifi"
                  color={colors.warning}
                />
              )}
              {device.isSelf && (
                <DetailRow
                  label="Role"
                  value="This Device"
                  icon="smartphone"
                  color={colors.primary}
                />
              )}
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "flex-end",
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.6)",
  },
  sheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 12,
    maxHeight: "80%",
  },
  handle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    alignSelf: "center",
    marginBottom: 16,
  },
  sheetHeader: {
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  deviceIcon: {
    width: 52,
    height: 52,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  titleInfo: {
    flex: 1,
    gap: 4,
  },
  deviceName: {
    fontSize: 17,
    fontFamily: "Inter_600SemiBold",
  },
  statusRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
  },
  statusText: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
  },
  closeBtn: {
    padding: 8,
  },
  detailsScroll: {
    paddingHorizontal: 20,
  },
  detailsCard: {
    borderRadius: 14,
    borderWidth: 1,
    overflow: "hidden",
    marginBottom: 20,
  },
  detailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  detailLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    width: 100,
  },
  detailLabel: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
  },
  detailValue: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
    flex: 1,
    textAlign: "right",
  },
});
