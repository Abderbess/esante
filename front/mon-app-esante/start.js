const { spawn } = require('child_process');

const ip = '192.168.1.21';
process.env.REACT_NATIVE_PACKAGER_HOSTNAME = ip;

console.log(`✅ Lancement d'Expo avec l'IP locale : ${ip}`);

const expo = spawn('npx', ['expo', 'start'], {
  env: process.env,
  stdio: 'inherit',
  shell: true,
});

expo.on('exit', (code) => {
  console.log(`🚀 Expo a quitté avec le code ${code}`);
});
