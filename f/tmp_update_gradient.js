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

  // Change linear gradient overlay from transparent/black to transparent/dark-green
  content = content.replace(/colors=\{\['rgba\(0,0,0,0\)', 'rgba\(0,0,0,0\.7\)'\]\}/g, "colors={['rgba(0,0,0,0)', 'rgba(0,120,110,0.85)']} ");

  fs.writeFileSync(filePath, content, 'utf8');
});

console.log('Added green bottom fade to 5 files.');
