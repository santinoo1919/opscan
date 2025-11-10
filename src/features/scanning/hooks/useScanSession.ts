import { useCallback, useMemo, useRef, useState } from "react";
import { Platform } from "react-native";
import type { BarcodeScanningResult } from "expo-camera";
import {
  cacheDirectory,
  documentDirectory,
  EncodingType,
  writeAsStringAsync,
} from "expo-file-system/legacy";
import * as Haptics from "expo-haptics";
import * as Sharing from "expo-sharing";

import type { Scan } from "../types";
import { buildCsv } from "../utils/csv";

export type UseScanSessionResult = {
  scans: Scan[];
  latestScans: Scan[];
  totalDuplicates: number;
  hasScans: boolean;
  isPaused: boolean;
  isExporting: boolean;
  handleBarcodeScanned: (result: BarcodeScanningResult) => void;
  resetSession: () => void;
  pause: () => void;
  resume: () => void;
  togglePause: () => void;
  exportSession: () => Promise<void>;
};

const NEW_SCAN_DEBOUNCE_MS = 1200;

export const useScanSession = (): UseScanSessionResult => {
  const [scans, setScans] = useState<Scan[]>([]);
  const [isPaused, setIsPaused] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [sessionStartedAt, setSessionStartedAt] = useState<number>(() =>
    Date.now()
  );

  const lastScanValueRef = useRef<string | null>(null);
  const lastScanTimestampRef = useRef<number>(0);

  const hasScans = scans.length > 0;

  const totalDuplicates = useMemo(
    () => scans.filter((scan) => scan.duplicate).length,
    [scans]
  );

  const latestScans = useMemo(
    () => [...scans].reverse().slice(0, 10),
    [scans]
  );

  const handleBarcodeScanned = useCallback(
    ({ data }: BarcodeScanningResult) => {
      if (!data || isPaused) {
        return;
      }

      const now = Date.now();
      const seenRecently =
        data === lastScanValueRef.current &&
        now - lastScanTimestampRef.current < NEW_SCAN_DEBOUNCE_MS;

      if (seenRecently) {
        return;
      }

      lastScanValueRef.current = data;
      lastScanTimestampRef.current = now;

      setScans((previous) => {
        const duplicate = previous.some((scan) => scan.value === data);
        const nextScan: Scan = {
          id: `${now}-${Math.random().toString(36).slice(2, 6)}`,
          value: data,
          timestamp: now,
          duplicate,
        };

        return [...previous, nextScan];
      });

      if (Platform.OS !== "web") {
        Haptics.notificationAsync(
          Haptics.NotificationFeedbackType.Success
        ).catch(() => {});
      }
    },
    [isPaused]
  );

  const resetSession = useCallback(() => {
    setScans([]);
    setSessionStartedAt(Date.now());
    lastScanValueRef.current = null;
    lastScanTimestampRef.current = 0;
  }, []);

  const exportSession = useCallback(async () => {
    if (!hasScans || isExporting) {
      return;
    }

    setIsExporting(true);

    try {
      const filename = `bundle-scan-${sessionStartedAt}.csv`;
      const baseDirectory = documentDirectory ?? cacheDirectory;

      if (!baseDirectory) {
        throw new Error("No writable directory available");
      }

      const fileUri = `${baseDirectory}${filename}`;
      const csvContent = buildCsv(scans);

      await writeAsStringAsync(fileUri, csvContent, {
        encoding: EncodingType.UTF8,
      });

      const canShare = await Sharing.isAvailableAsync();

      if (canShare) {
        await Sharing.shareAsync(fileUri, {
          mimeType: "text/csv",
          dialogTitle: "Export bundle scan run",
          UTI: "public.comma-separated-values-text",
        });
      }
    } finally {
      setIsExporting(false);
    }
  }, [hasScans, isExporting, scans, sessionStartedAt]);

  const pause = useCallback(() => {
    setIsPaused(true);
  }, []);

  const resume = useCallback(() => {
    setIsPaused(false);
  }, []);

  const togglePause = useCallback(() => {
    setIsPaused((previous) => !previous);
  }, []);

  return {
    scans,
    latestScans,
    totalDuplicates,
    hasScans,
    isPaused,
    isExporting,
    handleBarcodeScanned,
    resetSession,
    pause,
    resume,
    togglePause,
    exportSession,
  };
};

