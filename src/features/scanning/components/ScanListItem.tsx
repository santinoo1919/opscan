import { memo, useMemo } from "react";
import { Text, View } from "react-native";

import type { Scan } from "../types";

type ScanListItemProps = {
  scan: Scan;
};

const ScanListItemComponent = ({ scan }: ScanListItemProps) => {
  const timestamp = useMemo(
    () => new Date(scan.timestamp).toLocaleTimeString(),
    [scan.timestamp]
  );

  return (
    <View className="mb-2 rounded-2xl border border-border-subtle bg-surface px-4 py-3">
      <Text className="text-body font-medium text-content">{scan.value}</Text>
      <View className="mt-1 flex-row items-center justify-between">
        <Text className="text-xs text-content-subtle">{timestamp}</Text>
        {scan.duplicate && (
          <View className="rounded-full bg-accent-subtle px-2 py-0.5">
            <Text className="text-[10px] font-semibold uppercase text-accent-emphasis">
              duplicate
            </Text>
          </View>
        )}
      </View>
    </View>
  );
};

export const ScanListItem = memo(ScanListItemComponent);
