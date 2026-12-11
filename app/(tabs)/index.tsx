import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { AppState, Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { FramewiseOverlay, type GuideMode } from "@/lib/framewise-overlay";

const INK = "#111412";
const PANEL = "#1B201D";
const MUTED = "#9CA69A";
const CITRON = "#D8F56A";
const GUIDES: { id: GuideMode; title: string; detail: string }[] = [
  { id: "thirds", title: "Thirds", detail: "Balance subject and space" },
  { id: "center", title: "Center", detail: "Symmetry and direct portraits" },
  { id: "golden", title: "Golden ratio", detail: "A softer visual path" },
  { id: "safe", title: "Safe frame", detail: "Room for crop and text" },
  { id: "subject", title: "Subject target", detail: "Place a face or focal point" },
];
const PRESETS: { label: string; guide: GuideMode }[] = [
  { label: "Portrait", guide: "subject" },
  { label: "Landscape", guide: "thirds" },
  { label: "Street", guide: "golden" },
  { label: "Food", guide: "center" },
  { label: "Architecture", guide: "safe" },
];

export default function HomeScreen() {
  const router = useRouter();
  const [guide, setGuide] = useState<GuideMode>("thirds");
  const [opacity, setOpacity] = useState(0.82);
  const [scale, setScale] = useState(1);
  const [running, setRunning] = useState(false);
  const [permission, setPermission] = useState(false);
  const [status, setStatus] = useState("Guides stay above your camera; shutter taps pass through.");

  const refresh = useCallback(async () => {
    const allowed = await FramewiseOverlay.hasPermission();
    setPermission(allowed);
    setRunning(await FramewiseOverlay.isRunning());
  }, []);

  useFocusEffect(useCallback(() => {
    void refresh();
  }, [refresh]));

  useEffect(() => {
    AsyncStorage.multiGet(["framewise.guide", "framewise.opacity", "framewise.scale"]).then(([savedGuide, savedOpacity, savedScale]) => {
      if (savedGuide[1] && GUIDES.some((item) => item.id === savedGuide[1])) setGuide(savedGuide[1] as GuideMode);
      if (savedOpacity[1]) setOpacity(Number(savedOpacity[1]));
      if (savedScale[1]) setScale(Number(savedScale[1]));
    });
    const listener = AppState.addEventListener("change", (state) => { if (state === "active") refresh(); });
    return () => listener.remove();
  }, [refresh]);

  const chooseGuide = (value: GuideMode) => {
    setGuide(value);
    void AsyncStorage.setItem("framewise.guide", value);
    if (running) void FramewiseOverlay.start({ guide: value, opacity, scale });
  };
  const chooseOpacity = (value: number) => {
    setOpacity(value);
    void AsyncStorage.setItem("framewise.opacity", String(value));
    if (running) void FramewiseOverlay.start({ guide, opacity: value, scale });
  };
  const chooseScale = (value: number) => {
    setScale(value);
    void AsyncStorage.setItem("framewise.scale", String(value));
    if (running) void FramewiseOverlay.start({ guide, opacity, scale: value });
  };
  const start = async () => {
    if (Platform.OS !== "android") {
      setStatus("The floating overlay needs an Android build. Preview the guide controls here.");
      return;
    }
    if (!(await FramewiseOverlay.hasPermission())) {
      setStatus("Allow ‘Display over other apps’ in Android Settings, then return here.");
      await FramewiseOverlay.requestPermission();
      return;
    }
    const ok = await FramewiseOverlay.start({ guide, opacity, scale });
    setRunning(ok);
    setStatus(ok ? "Guide active. Open your usual camera app; taps pass through." : "Could not start the overlay. Check Android permission and try again.");
  };
  const stop = async () => {
    await FramewiseOverlay.stop();
    setRunning(false);
    setStatus("Guide paused. Your camera app remains in control of photos.");
  };
  const openCamera = async () => {
    if (Platform.OS === "android") await FramewiseOverlay.openStockCamera();
    else setStatus("Open your phone’s stock camera after enabling the Android overlay.");
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <View style={styles.mark}><View style={styles.markDot} /></View>
          <View style={{ flex: 1 }}><Text style={styles.eyebrow}>FIELD OPTICS · PHOTO GUIDE</Text><Text style={styles.brand}>FRAMEWISE</Text></View>
          <Pressable accessibilityLabel="Photo coaching" onPress={() => router.push("/(tabs)/review")} style={styles.headerButton}><Text style={styles.headerButtonText}>REVIEW</Text></Pressable>
        </View>

        <View style={styles.hero}>
          <Text style={styles.eyebrow}>CAMERA COMPANION</Text>
          <Text style={styles.title}>Frame the shot.{"\n"}Your camera, your way.</Text>
          <Text style={styles.body}>A quiet guide layer over your stock camera. Framewise never takes the photo.</Text>
          <View style={styles.statusRow}><View style={[styles.statusDot, running && styles.statusOn]} /><Text style={styles.statusText}>{running ? "OVERLAY ACTIVE" : "OVERLAY PAUSED"}</Text></View>
          <Text style={styles.statusBody}>{status}</Text>
          {!permission && Platform.OS === "android" && <Text style={styles.permissionHint}>Android will ask you to allow “Display over other apps.” This lets Framewise draw guides only; it cannot see the camera preview.</Text>}
          <Pressable onPress={running ? stop : start} style={({ pressed }) => [styles.primaryButton, pressed && { opacity: 0.82 }]}>
            <Text style={styles.primaryButtonText}>{running ? "PAUSE OVERLAY" : "ENABLE CAMERA GUIDE"}</Text><Text style={styles.buttonArrow}>↗</Text>
          </Pressable>
          <Pressable onPress={openCamera} style={styles.secondaryButton}><Text style={styles.secondaryButtonText}>OPEN STOCK CAMERA</Text></Pressable>
        </View>

        <SectionTitle number="01" title="QUICK PRESETS" note="Set the frame before you shoot" />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
          {PRESETS.map((item) => <Pressable key={item.label} onPress={() => chooseGuide(item.guide)} style={[styles.presetChip, guide === item.guide && styles.presetSelected]}><Text style={[styles.presetText, guide === item.guide && styles.presetTextSelected]}>{item.label}</Text></Pressable>)}
        </ScrollView>

        <SectionTitle number="02" title="COMPOSITION GUIDES" note="Tap to choose what floats over camera" />
        <View style={styles.guideList}>
          {GUIDES.map((item, index) => <Pressable key={item.id} onPress={() => chooseGuide(item.id)} style={[styles.guideItem, guide === item.id && styles.guideItemActive]}>
            <View style={styles.guideNumber}><Text style={styles.guideNumberText}>0{index + 1}</Text></View><View style={{ flex: 1 }}><Text style={styles.guideTitle}>{item.title}</Text><Text style={styles.guideDetail}>{item.detail}</Text></View><View style={[styles.radio, guide === item.id && styles.radioActive]}>{guide === item.id && <View style={styles.radioInner} />}</View>
          </Pressable>)}
        </View>

        <SectionTitle number="03" title="GUIDE VISIBILITY" note="Choose a contrast that suits the scene" />
        <View style={styles.opacityRow}>{[{ value: 0.5, label: "SOFT" }, { value: 0.82, label: "BALANCED" }, { value: 1, label: "BOLD" }].map((item) => <Pressable key={item.label} onPress={() => chooseOpacity(item.value)} style={[styles.opacityOption, opacity === item.value && styles.opacitySelected]}><Text style={[styles.opacityLabel, opacity === item.value && styles.opacityTextSelected]}>{item.label}</Text></Pressable>)}</View>

        <SectionTitle number="04" title="GUIDE SIZE" note="Set the footprint of the floating frame" />
        <View style={styles.opacityRow}>{[{ value: 0.72, label: "COMPACT" }, { value: 0.86, label: "MEDIUM" }, { value: 1, label: "FULL" }].map((item) => <Pressable key={item.label} onPress={() => chooseScale(item.value)} style={[styles.opacityOption, scale === item.value && styles.opacitySelected]}><Text style={[styles.opacityLabel, scale === item.value && styles.opacityTextSelected]}>{item.label}</Text></Pressable>)}</View>

        <Pressable onPress={() => router.push("/(tabs)/review")} style={styles.reviewCard}><View><Text style={styles.eyebrow}>AFTER THE SHOT</Text><Text style={styles.reviewTitle}>Review a photo locally</Text><Text style={styles.reviewBody}>Import a photo from your camera roll for on-device framing prompts. This build does not upload it.</Text></View><Text style={styles.reviewArrow}>→</Text></Pressable>
        <Pressable onPress={() => router.push("/privacy")} style={styles.reviewCard}><Text style={styles.headerButtonText}>PRIVACY & PERMISSION HELP</Text><Text style={styles.reviewArrow}>→</Text></Pressable>
        <Text style={styles.footer}>NO CAMERA ACCESS · NO SHUTTER · NO LIVE PREVIEW ANALYSIS</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

function SectionTitle({ number, title, note }: { number: string; title: string; note: string }) {
  return <View style={styles.sectionHeader}><Text style={styles.sectionNumber}>{number}</Text><View><Text style={styles.sectionTitle}>{title}</Text><Text style={styles.sectionNote}>{note}</Text></View></View>;
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: INK }, content: { paddingHorizontal: 22, paddingTop: 8, paddingBottom: 36, gap: 18 },
  header: { flexDirection: "row", alignItems: "center", gap: 11, marginBottom: 8 }, mark: { width: 34, height: 34, borderColor: CITRON, borderWidth: 2, borderRadius: 9, alignItems: "center", justifyContent: "center" }, markDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: CITRON, transform: [{ translateX: 4 }, { translateY: -3 }] },
  eyebrow: { color: CITRON, letterSpacing: 1.5, fontSize: 10, fontWeight: "700" }, brand: { color: "#F4F6EF", fontSize: 15, letterSpacing: 2.2, fontWeight: "800", marginTop: 3 }, headerButton: { borderWidth: 1, borderColor: "#414940", borderRadius: 14, paddingHorizontal: 12, paddingVertical: 9 }, headerButtonText: { color: "#E5EBDD", fontSize: 10, letterSpacing: 1.2, fontWeight: "700" },
  hero: { backgroundColor: PANEL, borderRadius: 24, borderColor: "#303831", borderWidth: 1, padding: 20, gap: 12 }, title: { color: "#F6F6F0", fontSize: 29, lineHeight: 34, fontWeight: "700", letterSpacing: -0.6 }, body: { color: "#C1C9BE", fontSize: 14, lineHeight: 21, maxWidth: 310 }, statusRow: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 2 }, statusDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: "#677167" }, statusOn: { backgroundColor: CITRON }, statusText: { color: "#D8DED5", fontSize: 10, letterSpacing: 1.2, fontWeight: "700" }, statusBody: { color: MUTED, fontSize: 12, lineHeight: 18 }, permissionHint: { color: "#C9D7A8", backgroundColor: "#293024", padding: 11, borderRadius: 12, fontSize: 11, lineHeight: 17 },
  primaryButton: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", backgroundColor: CITRON, borderRadius: 16, paddingHorizontal: 17, paddingVertical: 15, marginTop: 2 }, primaryButtonText: { color: INK, fontSize: 12, fontWeight: "900", letterSpacing: 1.1 }, buttonArrow: { color: INK, fontSize: 20, fontWeight: "700" }, secondaryButton: { borderColor: "#56614F", borderWidth: 1, borderRadius: 14, padding: 13, alignItems: "center" }, secondaryButtonText: { color: "#DDE4D5", fontSize: 11, fontWeight: "700", letterSpacing: 1.2 },
  sectionHeader: { flexDirection: "row", gap: 11, alignItems: "flex-start", marginTop: 8 }, sectionNumber: { color: CITRON, fontSize: 11, fontFamily: "monospace", marginTop: 2 }, sectionTitle: { color: "#EEF1E9", fontSize: 12, letterSpacing: 1.1, fontWeight: "800" }, sectionNote: { color: MUTED, fontSize: 11, marginTop: 4 }, chipRow: { gap: 8, paddingBottom: 4 }, presetChip: { borderWidth: 1, borderColor: "#3D463E", borderRadius: 15, paddingHorizontal: 13, paddingVertical: 10, backgroundColor: "#191E1A" }, presetSelected: { borderColor: CITRON, backgroundColor: "#293024" }, presetText: { color: "#C6CEC1", fontSize: 11, fontWeight: "600" }, presetTextSelected: { color: CITRON },
  guideList: { gap: 8 }, guideItem: { flexDirection: "row", alignItems: "center", gap: 12, borderWidth: 1, borderColor: "#2E362F", backgroundColor: "#171C19", padding: 13, borderRadius: 15 }, guideItemActive: { borderColor: "#80964C", backgroundColor: "#20271D" }, guideNumber: { width: 29, height: 29, borderRadius: 9, backgroundColor: "#252C26", alignItems: "center", justifyContent: "center" }, guideNumberText: { color: CITRON, fontSize: 10, fontFamily: "monospace" }, guideTitle: { color: "#EFF2E8", fontSize: 13, fontWeight: "700" }, guideDetail: { color: MUTED, fontSize: 11, marginTop: 3 }, radio: { width: 18, height: 18, borderRadius: 9, borderWidth: 1.5, borderColor: "#6B7569", alignItems: "center", justifyContent: "center" }, radioActive: { borderColor: CITRON }, radioInner: { width: 8, height: 8, borderRadius: 4, backgroundColor: CITRON },
  opacityRow: { flexDirection: "row", gap: 8 }, opacityOption: { flex: 1, borderRadius: 12, borderWidth: 1, borderColor: "#3B443C", paddingVertical: 12, alignItems: "center" }, opacitySelected: { borderColor: CITRON, backgroundColor: "#293024" }, opacityLabel: { color: MUTED, fontSize: 9, letterSpacing: 0.8, fontWeight: "700" }, opacityTextSelected: { color: CITRON }, reviewCard: { flexDirection: "row", alignItems: "center", backgroundColor: "#222923", borderRadius: 18, padding: 16, gap: 12, borderWidth: 1, borderColor: "#424E3D" }, reviewTitle: { color: "#F0F1E8", fontSize: 16, fontWeight: "700", marginTop: 6 }, reviewBody: { color: "#ADB7AA", fontSize: 11, lineHeight: 16, marginTop: 5, maxWidth: 270 }, reviewArrow: { color: CITRON, fontSize: 23, marginLeft: "auto" }, footer: { color: "#788276", textAlign: "center", fontSize: 9, lineHeight: 15, letterSpacing: 1.2, marginTop: 8 },
});
