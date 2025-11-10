import { useMemo } from "react";
import { FlatList, Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import type { UseScanSessionResult } from "../hooks/useScanSession";
import { ScanListItem } from "./ScanListItem";

type SummaryScreenProps = {
  session: UseScanSessionResult;
  onStartScanning: () => Promise<void> | void;
  permissionGranted: boolean;
};

export const SummaryScreen = ({
  session,
  onStartScanning,
  permissionGranted,
}: SummaryScreenProps) => {
  const summaryListData = useMemo(
    () => [...session.scans].reverse(),
    [session.scans]
  );

  return (
    <SafeAreaView
      className="flex-1 bg-surface-strong"
      edges={["top", "right", "left", "bottom"]}
    >
      <View className="flex-1">
        <View className="border-b border-border-strong bg-surface-strong px-5 py-5">
          <View className="flex-row items-start justify-between gap-3">
            <View className="flex-1">
              <Text className="text-heading font-heading text-content">
                Bundle scan summary
              </Text>
              <Text className="mt-1 text-xs text-content-subtle">
                {session.hasScans
                  ? `${session.scans.length} total scans · ${session.totalDuplicates} duplicates flagged`
                  : "No scans yet. Start a new run when the truck arrives."}
              </Text>
            </View>
            <Pressable
              className="shrink-0 self-start rounded-full border border-border-subtle bg-surface px-4 py-2"
              disabled={!session.hasScans || session.isExporting}
              onPress={session.exportSession}
            >
              <Text className="text-xs font-semibold uppercase tracking-widest text-content">
                {session.isExporting ? "Exporting…" : "Export"}
              </Text>
            </Pressable>
          </View>
        </View>

        <FlatList
          className="flex-1 px-5"
          data={summaryListData}
          keyExtractor={(scan) => scan.id}
          renderItem={({ item }) => <ScanListItem scan={item} />}
          ListEmptyComponent={
            <View className="mt-8 items-center rounded-2xl border border-dashed border-border-subtle px-6 py-12">
              <Text className="text-sm text-content-subtle">
                You will see scanned barcodes listed here during your run.
              </Text>
            </View>
          }
          contentContainerStyle={{ paddingVertical: 24 }}
        />

        <View className="border-t border-border-strong bg-surface-strong px-5 py-4">
          <View className="flex-row gap-3">
            <Pressable
              className="flex-1 items-center justify-center rounded-full bg-accent px-4 py-3"
              onPress={onStartScanning}
            >
              <Text className="text-sm font-semibold text-surface-strong">
                {permissionGranted ? "Resume scanning" : "Start scanning"}
              </Text>
            </Pressable>
            <Pressable
              className="items-center justify-center rounded-full border border-border-strong px-4 py-3"
              disabled={!session.hasScans}
              onPress={session.resetSession}
            >
              <Text className="text-sm font-semibold text-content">Reset</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
};

