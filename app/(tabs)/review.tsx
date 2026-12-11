import * as ImagePicker from "expo-image-picker";
import { useState } from "react";
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const LIME = "#D8F56A";
type Picked = { uri: string; width: number; height: number };

export default function ReviewScreen() {
  const [photo, setPhoto] = useState<Picked | null>(null);
  const [error, setError] = useState<string | null>(null);

  const pick = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ["images"], quality: 0.82 });
      if (!result.canceled) {
        const asset = result.assets[0];
        setPhoto({ uri: asset.uri, width: asset.width, height: asset.height });
        setError(null);
      }
    } catch {
      setError("The photo picker could not open. Try again or use the phone’s share menu to open Framewise.");
    }
  };

  const ratio = photo ? photo.width / Math.max(photo.height, 1) : 1;
  const orientation = ratio > 1.15 ? "Landscape frame" : ratio < 0.87 ? "Portrait frame" : "Near-square frame";
  const tips = ratio > 1.15
    ? ["Check that the horizon is level; keep it near the upper or lower third rather than halfway through the frame.", "Leave breathing room in the direction a person or moving subject is facing.", "Scan the far left and right edges for bright distractions before you crop."]
    : ratio < 0.87
      ? ["For a portrait, try keeping the eyes near the upper third and leave a little headroom.", "If the subject looks or moves to one side, leave more open space in that direction.", "Check that hands, feet, and architectural lines are not clipped unintentionally."]
      : ["A centered subject can feel deliberate in a square crop; otherwise try shifting it toward a third.", "Keep important details away from the extreme corners where a later crop may cut them.", "Simplify the background and leave a clean margin around the main subject."];

  return <SafeAreaView style={styles.safe}><ScrollView contentContainerStyle={styles.page}>
    <Text style={styles.kicker}>AFTER THE SHOT · ON DEVICE</Text>
    <Text style={styles.title}>A second look at your frame.</Text>
    <Text style={styles.copy}>Choose a photo you took in your official camera app. The system photo picker gives access only to the image you select. Framewise does not take photos or read another app’s live preview.</Text>
    <Pressable accessibilityRole="button" style={styles.button} onPress={pick}><Text style={styles.buttonText}>{photo ? "CHOOSE A DIFFERENT PHOTO" : "IMPORT A PHOTO"}</Text></Pressable>
    {error && <Text style={styles.error}>{error}</Text>}
    {photo ? <>
      <Image source={{ uri: photo.uri }} style={styles.image} resizeMode="contain" accessibilityLabel="Selected photo for local framing review" />
      <View style={styles.card}>
        <Text style={styles.kicker}>{orientation.toUpperCase()}</Text>
        <Text style={styles.cardTitle}>A quick composition checklist</Text>
        {tips.map((tip, index) => <View key={tip} style={styles.tipRow}><Text style={styles.tipNum}>0{index + 1}</Text><Text style={styles.copy}>{tip}</Text></View>)}
        <Text style={styles.disclaimer}>These are general orientation-based prompts, not AI image recognition. Your selected image stays on this device; no image or review is uploaded or saved by Framewise.</Text>
      </View>
    </> : <View style={styles.card}><Text style={styles.cardTitle}>What to check</Text><Text style={styles.copy}>Look for a clear focal point, breathing room, level lines, distracting edges, and a crop that does not cut off important details. After you select a photo, Framewise suggests a short checklist based on its orientation only.</Text></View>}
  </ScrollView></SafeAreaView>;
}

const styles = StyleSheet.create({
  safe:{flex:1,backgroundColor:"#111412"}, page:{padding:22,gap:16}, kicker:{color:LIME,fontSize:10,fontWeight:"800",letterSpacing:1.2},
  title:{color:"#F4F6EF",fontSize:29,fontWeight:"700",lineHeight:34}, copy:{color:"#BFC8BC",fontSize:14,lineHeight:21},
  button:{backgroundColor:LIME,padding:16,borderRadius:15,alignItems:"center"}, buttonText:{color:"#111412",fontWeight:"900",letterSpacing:1},
  image:{width:"100%",height:340,borderRadius:18,backgroundColor:"#202520"}, card:{backgroundColor:"#1B201D",borderRadius:18,borderWidth:1,borderColor:"#364036",padding:17,gap:12},
  cardTitle:{color:"#F0F2E9",fontSize:17,fontWeight:"700"}, tipRow:{flexDirection:"row",gap:11,alignItems:"flex-start"}, tipNum:{color:LIME,fontSize:11,fontFamily:"monospace",paddingTop:2},
  disclaimer:{color:LIME,fontSize:12,lineHeight:17,marginTop:4}, error:{color:"#FFB4A6",fontSize:13,lineHeight:19},
});
