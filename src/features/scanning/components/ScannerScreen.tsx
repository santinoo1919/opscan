import type { PermissionResponse } from "expo-modules-core";
import { CameraView } from "expo-camera";
import { FlatList, Platform, Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import type { UseScanSessionResult } from "../hooks/useScanSession";
import { ALL_BARCODE_TYPES } from "../utils/barcodeTypes";
import { ScanListItem } from "./ScanListItem";

type ScannerScreenProps = {
  session: UseScanSessionResult;
  onClose: () => void;
  onRequestPermission: () => Promise<PermissionResponse>;
  permissionDenied: boolean;
};

export const ScannerScreen = ({
  session,
  onClose,
  onRequestPermission,
  permissionDenied,
}: ScannerScreenProps) => {
  const { latestScans, hasScans, isExporting, isPaused } = session;

  return (
    <SafeAreaView
      className="flex-1 bg-surface-strong"
      edges={["top", "right", "left", "bottom"]}
    >
      {permissionDenied ? (
        <View className="flex-1 items-center justify-center gap-6 px-6">
          <Text className="text-center text-heading font-heading text-content">
            Camera access needed
          </Text>
          <Text className="text-center text-body text-content-subtle">
            We use the camera to scan barcodes on incoming bundles. Grant
            permission to get started.
          </Text>
          <Pressable
            className="rounded-full bg-accent px-6 py-3"
            onPress={onRequestPermission}
          >
            <Text className="text-sm font-semibold text-surface-strong">
              Allow camera access
            </Text>
          </Pressable>
          <Pressable
            className="rounded-full border border-border-strong px-6 py-3"
            onPress={onClose}
          >
            <Text className="text-sm font-semibold text-content">
              Back to summary
            </Text>
          </Pressable>
        </View>
      ) : (
        <View className="flex-1">
          <View className="flex-1">
            <View className="flex-row items-start justify-between gap-3 px-5 py-4">
              <Pressable
                className="shrink-0 rounded-full border border-border-strong px-4 py-2"
                onPress={onClose}
              >
                <Text className="text-xs font-semibold uppercase tracking-widest text-content">
                  Close
                </Text>
              </Pressable>
              <View className="flex-1 px-4">
                <Text className="text-center text-heading font-heading text-content">
                  Scanning
                </Text>
                <Text className="mt-1 text-center text-xs text-content-subtle">
                  {session.scans.length} scanned · {session.totalDuplicates}{" "}
                  duplicates
                </Text>
              </View>
              <Pressable
                className="shrink-0 rounded-full border border-border-subtle bg-surface px-4 py-2"
                disabled={!hasScans || isExporting}
                onPress={session.exportSession}
              >
                <Text className="text-xs font-semibold uppercase tracking-widest text-content">
                  {isExporting ? "Exporting…" : "Export"}
                </Text>
              </Pressable>
            </View>

            <View className="flex-1">
              {!isPaused ? (
                <CameraView
                  className="flex-1"
                  facing="back"
                  barcodeScannerSettings={{ barcodeTypes: ALL_BARCODE_TYPES }}
                  onBarcodeScanned={session.handleBarcodeScanned}
                >
                  <View className="flex-1 items-center justify-end bg-black/30 pb-6">
                    <Text className="rounded-full bg-surface px-4 py-1 text-xs font-medium uppercase tracking-widest text-content-subtle">
                      Align barcode within frame
                    </Text>
                  </View>
                </CameraView>
              ) : (
                <View className="flex-1 items-center justify-center border-y border-dashed border-border-strong bg-surface/30">
                  <Text className="text-body font-heading text-content">
                    Camera paused
                  </Text>
                </View>
              )}
            </View>

            <View className="px-5 py-5">
              <Text className="mb-3 text-xs uppercase tracking-widest text-content-subtle">
                Latest scans
              </Text>
              <FlatList
                data={latestScans}
                keyExtractor={(scan) => scan.id}
                renderItem={({ item }) => <ScanListItem scan={item} />}
                ListEmptyComponent={
                  <View className="items-center rounded-2xl border border-dashed border-border-subtle px-6 py-8">
                    <Text className="text-sm text-content-subtle">
                      Scan a barcode to start building your bundle list.
                    </Text>
                  </View>
                }
              />
            </View>
          </View>

          <View className="border-t border-border-strong bg-surface-strong px-5 py-4">
            <View className="flex-row gap-3">
              <Pressable
                className="flex-1 items-center justify-center rounded-full bg-accent px-4 py-3"
                onPress={session.togglePause}
              >
                <Text className="text-sm font-semibold text-surface-strong">
                  {isPaused ? "Resume" : "Pause"}
                </Text>
              </Pressable>
              <Pressable
                className="items-center justify-center rounded-full border border-border-strong px-4 py-3"
                disabled={!hasScans}
                onPress={session.resetSession}
              >
                <Text className="text-sm font-semibold text-content">Reset</Text>
              </Pressable>
            </View>
            {Platform.OS === "ios" && (
              <Text className="mt-3 text-center text-[10px] uppercase tracking-widest text-content-subtle">
                Files export to the Files app
              </Text>
            )}
          </View>
        </View>
      )}
    </SafeAreaView>
  );
};

