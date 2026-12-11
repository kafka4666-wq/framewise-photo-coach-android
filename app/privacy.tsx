import { useRouter } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
const LIME = "#D8F56A";
const sections = [
  ["Camera access", "Framewise does not request camera permission, launch its own camera, capture photos, or read a stock camera’s live preview. The shutter and photo controls remain in the official camera app."],
  ["Floating guide permission", "Android’s “Display over other apps” special permission is used only to draw the selected composition guide. The overlay is transparent and touch-through. You can stop it in Framewise; Android or your phone manufacturer may restrict overlays over some apps or secure screens."],
  ["Imported photos", "The review screen uses Android’s system photo picker. It receives the photo you select and shows orientation-based prompts locally. This build does not upload, persist, or run AI analysis on your photo."],
  ["AI coaching status", "AI analysis is not enabled in this build. The current managed model catalog does not expose verified image-input support or pricing for its available models. No image-analysis request will be sent until those details and an explicit per-photo consent flow are verified."],
];
export default function PrivacyScreen() {
  const router = useRouter();
  return <SafeAreaView style={styles.safe}><ScrollView contentContainerStyle={styles.page}>
    <Pressable onPress={() => router.back()}><Text style={styles.back}>← BACK</Text></Pressable>
    <Text style={styles.kicker}>FRAMEWISE · PRIVACY & HELP</Text><Text style={styles.title}>Quiet by design.</Text>
    {sections.map(([heading, body]) => <View style={styles.card} key={heading}><Text style={styles.heading}>{heading}</Text><Text style={styles.copy}>{body}</Text></View>)}
    <Text style={styles.foot}>Permission tip: if Android blocks the guide, open Settings → Apps → Framewise → Display over other apps, enable it, then return to Framewise. The guide may need to be started again.</Text>
  </ScrollView></SafeAreaView>;
}
const styles=StyleSheet.create({safe:{flex:1,backgroundColor:"#111412"},page:{padding:22,gap:16},back:{color:LIME,fontSize:12,fontWeight:"800",letterSpacing:1},kicker:{color:LIME,fontSize:10,fontWeight:"800",letterSpacing:1.2,marginTop:10},title:{color:"#F4F6EF",fontSize:30,fontWeight:"700"},card:{backgroundColor:"#1B201D",borderRadius:18,borderWidth:1,borderColor:"#364036",padding:17,gap:8},heading:{color:"#F0F2E9",fontSize:16,fontWeight:"700"},copy:{color:"#BFC8BC",fontSize:13,lineHeight:20},foot:{color:LIME,fontSize:12,lineHeight:18,marginTop:3}});
