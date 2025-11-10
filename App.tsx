import { useCallback, useEffect, useState } from "react";
import { StatusBar } from "expo-status-bar";
import { useCameraPermissions } from "expo-camera";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { ScannerScreen } from "./src/features/scanning/components/ScannerScreen";
import { SummaryScreen } from "./src/features/scanning/components/SummaryScreen";
import { useScanSession } from "./src/features/scanning/hooks/useScanSession";

const SURFACE_STRONG_HEX = "#09090b";

export default function App() {
  const session = useScanSession();
  const { pause, resume } = session;
  const [permission, requestPermission] = useCameraPermissions();
  const [viewMode, setViewMode] = useState<"summary" | "scan">("summary");

  useEffect(() => {
    if (permission === null) {
      requestPermission().catch(() => {});
    }
  }, [permission, requestPermission]);

  const permissionGranted = permission?.granted === true;
  const permissionDenied = permission?.granted === false;

  const handleStartScanning = useCallback(async () => {
    if (!permissionGranted) {
      const response = await requestPermission();
      if (!response.granted) {
        return;
      }
    }

    resume();
    setViewMode("scan");
  }, [permissionGranted, requestPermission, resume]);

  const handleCloseScanner = useCallback(() => {
    pause();
    setViewMode("summary");
  }, [pause]);

  return (
    <SafeAreaProvider>
      <StatusBar
        style="light"
        backgroundColor={SURFACE_STRONG_HEX}
        translucent={false}
      />
      {viewMode === "scan" ? (
        <ScannerScreen
          session={session}
          onClose={handleCloseScanner}
          onRequestPermission={requestPermission}
          permissionDenied={permissionDenied}
        />
      ) : (
        <SummaryScreen
          session={session}
          onStartScanning={handleStartScanning}
          permissionGranted={permissionGranted}
        />
      )}
    </SafeAreaProvider>
  );
}
