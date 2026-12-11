import { Platform } from "react-native";
import { requireNativeModule } from "expo";

export type GuideMode = "thirds" | "center" | "golden" | "safe" | "subject";
export type OverlayOptions = { guide: GuideMode; opacity: number; scale: number };
type NativeOverlay = {
  hasPermission(): boolean;
  requestPermission(): void;
  isRunning(): boolean;
  start(guide: string, opacity: number, scale: number): boolean;
  stop(): void;
  openStockCamera(): void;
};
let cached: NativeOverlay | null | undefined;
function native(): NativeOverlay | null {
  if (Platform.OS !== "android") return null;
  if (cached === undefined) {
    try { cached = requireNativeModule<NativeOverlay>("FramewiseOverlay"); }
    catch { cached = null; }
  }
  return cached;
}
export const FramewiseOverlay = {
  async hasPermission() { return native()?.hasPermission() ?? false; },
  async requestPermission() { native()?.requestPermission(); },
  async isRunning() { return native()?.isRunning() ?? false; },
  async start(options: OverlayOptions) { return native()?.start(options.guide, options.opacity, options.scale) ?? false; },
  async stop() { native()?.stop(); },
  async openStockCamera() { native()?.openStockCamera(); },
};
