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

  // Change linear gradient overlay from green tint to transparent -> black gradient for text readability
  content = content.replace(/colors=\{\['rgba\(0,166,153,0\.5\)',\s*'rgba\(0,102,97,0\.95\)'\]\}/g, "colors={['rgba(0,0,0,0)', 'rgba(0,0,0,0.7)']} pointerEvents=\"none\"");

  // Adjust header height and padding
  content = content.replace(/headerImage: \{ width: '100%', height: 260 \}/g, "headerImage: { width: '100%', height: 300 }");

  fs.writeFileSync(filePath, content, 'utf8');
});

console.log('Done tweaking headers in 5 files.');
