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

  // Fix pointerEvents bug
  content = content.split(' pointerEvents="none"').join('');

  fs.writeFileSync(filePath, content, 'utf8');
});
console.log('Fixed pointerEvents');
