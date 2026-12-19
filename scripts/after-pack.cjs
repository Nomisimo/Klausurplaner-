// macOS: die App ad hoc signieren, bevor das DMG entsteht.
// electron-builder 25 überspringt identity "-" ohne Zertifikat im Schlüsselbund; dann ist die
// von Electron mitgebrachte Signatur nach dem Umbenennen ungültig, und macOS beendet die App
// auf Apple-Silicon-Macs sofort nach dem Start.
const { execFileSync } = require('node:child_process');
const path = require('node:path');

exports.default = async function afterPack(ctx) {
  if (ctx.electronPlatformName !== 'darwin') return;
  const app = path.join(ctx.appOutDir, `${ctx.packager.appInfo.productFilename}.app`);
  execFileSync('codesign', ['--force', '--deep', '--sign', '-', app], { stdio: 'inherit' });
  execFileSync('codesign', ['--verify', '--deep', '--strict', '--verbose=2', app], { stdio: 'inherit' });
};
