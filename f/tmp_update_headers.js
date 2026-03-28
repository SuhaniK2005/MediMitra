const fs = require('fs');
const path = require('path');

const screens = [
  'LoginScreen.tsx',
  'SignupPhoneScreen.tsx',
  'SignupEmailScreen.tsx',
  'OTPScreen.tsx',
  'SetPasswordScreen.tsx'
];

const basePath = 'c:/Users/HP/Desktop/it/medimitra/f/src/features/auth/screens';

screens.forEach(file => {
  const filePath = path.join(basePath, file);
  if (!fs.existsSync(filePath)) return;
  
  let content = fs.readFileSync(filePath, 'utf8');
  
  // 1. Ensure ImageBackground is imported
  if (!content.includes('ImageBackground')) {
    content = content.replace('ScrollView, Alert', 'ScrollView, Alert, ImageBackground');
  }

  // 2. Replace the LinearGradient header structure
  const headerRegex = /<LinearGradient colors=\{\[COLORS\.primary, COLORS\.primaryDark\]\} style=\{styles\.header\}>([\s\S]*?)<\/LinearGradient>/;
  const match = content.match(headerRegex);

  if (match) {
    const innerContent = match[1];
    const replacement = `<ImageBackground source={require('../../../assets/family.jpeg')} style={styles.headerImage}>
        <LinearGradient colors={['rgba(0,166,153,0.5)', 'rgba(0,102,97,0.95)']} style={styles.headerOverlay}>
          ${innerContent.trim()}
        </LinearGradient>
      </ImageBackground>`;
    content = content.replace(headerRegex, replacement);
  }

  // 3. Update styles
  if (!content.includes('headerImage:')) {
    content = content.replace('header: { paddingTop: 60, paddingBottom: 32, paddingHorizontal: SIZES.padding },',
       `headerImage: { width: '100%', height: 260 },\n  headerOverlay: { flex: 1, paddingTop: 60, paddingBottom: 32, paddingHorizontal: SIZES.padding, justifyContent: 'flex-end' },`);
  }

  fs.writeFileSync(filePath, content, 'utf8');
});

console.log('Done replacing headers in 5 files.');
