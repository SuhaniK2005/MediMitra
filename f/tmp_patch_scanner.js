const fs = require('fs');

const file = 'c:/Users/HP/Desktop/it/medimitra/f/src/features/pharmacist/screens/ScanScreen.tsx';
let content = fs.readFileSync(file, 'utf8');

// 1. Update container background
content = content.replace(
  "container: { flex: 1, backgroundColor: COLORS.background },",
  "container: { flex: 1, backgroundColor: '#F5F7F9' },"
);

// 2. Replace Header block (topBar)
const topBarRegex = /<View style=\{styles\.topBar\}>[\s\S]*?<\/View>/;
content = content.replace(
  topBarRegex,
  `<LinearGradient colors={['#1FAF8B', '#58D68D']} style={{ paddingHorizontal: 20, paddingTop: 60, paddingBottom: 30, borderBottomLeftRadius: 30, borderBottomRightRadius: 30, flexDirection: 'row', alignItems: 'center' }}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <MaterialCommunityIcons name="arrow-left" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <View style={{ flex: 1, alignItems: 'center', marginRight: 24 }}>
          <Text style={{ fontFamily: FONTS.bold, fontSize: 22, color: '#FFFFFF' }}>Medicine Scanner</Text>
          <Text style={{ fontFamily: FONTS.regular, fontSize: 13, color: 'rgba(255,255,255,0.9)', marginTop: 4 }}>Scan strip to detect details</Text>
        </View>
      </LinearGradient>`
);

// 3. Replace the Preview/Placeholder Box (Scan Card)
// It starts from `<Animated.View style={[styles.previewBox` up to `</Animated.View>`
const previewBoxRegex = /<Animated\.View style=\{\[styles\.previewBox[\s\S]*?<\/Animated\.View>/;
content = content.replace(
  previewBoxRegex,
  `<Animated.View style={[styles.previewBoxLight, { transform: [{ scale: pulseAnim }] }]}>
        {isWebCamOpen ? (
          <View style={styles.webCamContainer}>
             {Platform.OS === 'web' ? (
               <video ref={videoRef} autoPlay playsInline style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 20 }} />
             ) : (
               <Text style={styles.placeholderTextLight}>Camera preview not available</Text>
             )}
             <TouchableOpacity style={styles.captureBtn} onPress={captureWebCam}>
                <View style={styles.captureInner} />
             </TouchableOpacity>
          </View>
        ) : imageUris.length > 0 ? (
          <ScrollView horizontal style={styles.carouselContainer} contentContainerStyle={styles.carouselContent}>
            {imageUris.map((uri, idx) => (
              <View key={uri + idx} style={styles.imageWrapper}>
                <Image source={{ uri }} style={[styles.imagePreviewMulti, { borderRadius: 16 }]} />
                <TouchableOpacity style={styles.removeImgBtn} onPress={() => { setImageUris(p => p.filter((_, i) => i !== idx)); setImageFiles(p => p.filter((_, i) => i !== idx)); }}>
                  <Text style={{color: 'white', fontWeight: 'bold'}}>✕</Text>
                </TouchableOpacity>
              </View>
            ))}
          </ScrollView>
        ) : (
          <View style={styles.placeholderContainerLight}>
            <MaterialCommunityIcons name="line-scan" size={54} color="#22C55E" style={{marginBottom:10}} />
            <Text style={styles.placeholderTitleLight}>Tap to Scan</Text>
            <Text style={styles.placeholderSubLight}>Align strip inside frame</Text>
          </View>
        )}
      </Animated.View>`
);

// 4. Update action buttons container
const buttonsRegex = /<View style=\{\{ paddingHorizontal: 20, marginTop: 24 \}\}>[\s\S]*?(?=<\/View>\s*<View style=\{\{ paddingHorizontal: 20, marginTop: 30 \}\}>)/;
// Note: We need to match up to the end of the View. In the source file, it's lines 340-360.
// Then lines 362-381 is the Recent Scans block.
content = content.replace(
  /<View style=\{\{ paddingHorizontal: 20, marginTop: 24 \}\}>[\s\S]*?<\/View>/,
  `<View style={{ paddingHorizontal: 20, marginTop: 30, gap: 12 }}>
        {Platform.OS === 'web' ? (
          <>
            <TouchableOpacity style={styles.primaryBtnLight} onPress={startWebCam} disabled={isProcessing || isWebCamOpen}>
              <MaterialCommunityIcons name="camera" size={24} color="#FFF" style={{marginRight: 8}} />
              <Text style={styles.primaryBtnTextLight}>Scan Now</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.secondaryBtnLight} onPress={pickImageWeb} disabled={isProcessing}>
              <MaterialCommunityIcons name="folder-image" size={24} color="#6B7A8F" style={{marginRight: 8}} />
              <Text style={styles.secondaryBtnTextLight}>Gallery</Text>
            </TouchableOpacity>
          </>
        ) : (
          <>
            <TouchableOpacity style={styles.primaryBtnLight} onPress={() => pickImageNative(true)} disabled={isProcessing}>
              <MaterialCommunityIcons name="camera" size={24} color="#FFF" style={{marginRight: 8}} />
              <Text style={styles.primaryBtnTextLight}>Scan Now</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.secondaryBtnLight} onPress={() => pickImageNative(false)} disabled={isProcessing}>
              <MaterialCommunityIcons name="folder-image" size={24} color="#6B7A8F" style={{marginRight: 8}} />
              <Text style={styles.secondaryBtnTextLight}>Gallery</Text>
            </TouchableOpacity>
          </>
        )}
      </View>`
);

// 5. Remove "Recent Scans" block completely
const recentScansRegex = /<View style=\{\{ paddingHorizontal: 20, marginTop: 30 \}\}>\s*<Text style=\{\{ fontFamily: FONTS\.bold, fontSize: 16, color: '#fff', marginBottom: 12 \}\}>🔍 Recent Scans<\/Text>[\s\S]*?<\/View>/;
content = content.replace(recentScansRegex, '');

// 6. Append new styles to stylesheet
const newStylesStr = \`
  previewBoxLight: { marginHorizontal: 20, marginTop: 30, height: 260, backgroundColor: '#FFFFFF', borderRadius: 20, borderWidth: 2, borderColor: '#22C55E', borderStyle: 'dashed', elevation: 6, shadowColor: '#22C55E', shadowOpacity: 0.15, shadowRadius: 10, shadowOffset: { width: 0, height: 6 }, justifyContent: 'center', alignItems: 'center', overflow: 'hidden' },
  placeholderContainerLight: { justifyContent: 'center', alignItems: 'center' },
  placeholderTitleLight: { fontFamily: FONTS.bold, fontSize: 18, color: '#1E2A38' },
  placeholderSubLight: { fontFamily: FONTS.medium, fontSize: 13, color: '#6B7A8F', marginTop: 4 },
  placeholderTextLight: { color: '#6B7A8F', fontFamily: FONTS.medium },
  primaryBtnLight: { backgroundColor: '#22C55E', borderRadius: 30, height: 55, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', elevation: 4, shadowColor: '#22C55E', shadowOpacity: 0.3, shadowRadius: 8, shadowOffset: { width: 0, height: 4 } },
  primaryBtnTextLight: { color: '#FFFFFF', fontFamily: FONTS.bold, fontSize: 16 },
  secondaryBtnLight: { backgroundColor: '#FFFFFF', borderRadius: 30, height: 55, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: '#D1D5DB' },
  secondaryBtnTextLight: { color: '#6B7A8F', fontFamily: FONTS.semiBold, fontSize: 16 },
\`;
content = content.replace("const styles = StyleSheet.create({", "const styles = StyleSheet.create({\n" + newStylesStr);

fs.writeFileSync(file, content, 'utf8');
console.log('Scanner Redesign Patched successfully!');
