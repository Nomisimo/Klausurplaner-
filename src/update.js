// Versionen vergleichen und die neueste GitHub-Version finden (wie im Netzwerkplaner).
export const RELEASES_URL = 'https://github.com/Nomisimo/Klausurplaner-/releases';

export const parseVersion = (v) => {
  const m = String(v || '').trim().replace(/^v/i, '').match(/^(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?/);
  if (!m) return null;
  return { nums: [+m[1], +m[2], +m[3]], pre: m[4] ? m[4].split('.') : [] };
};

// SemVer inkl. Vorabversionen: 0.2.0-beta.1 < 0.2.0-beta.2 < 0.2.0
export const compareVersions = (a, b) => {
  const A = parseVersion(a);
  const B = parseVersion(b);
  if (!A || !B) return 0;
  for (let i = 0; i < 3; i++) if (A.nums[i] !== B.nums[i]) return A.nums[i] - B.nums[i];
  if (!A.pre.length || !B.pre.length) return (A.pre.length ? -1 : 0) - (B.pre.length ? -1 : 0);
  for (let i = 0; i < Math.max(A.pre.length, B.pre.length); i++) {
    const x = A.pre[i];
    const y = B.pre[i];
    if (x === undefined) return -1;
    if (y === undefined) return 1;
    const nx = /^\d+$/.test(x);
    const ny = /^\d+$/.test(y);
    if (nx && ny && +x !== +y) return +x - +y;
    if (nx !== ny) return nx ? -1 : 1;
    if (x !== y) return x < y ? -1 : 1;
  }
  return 0;
};

export const istBeta = (v) => /-(alpha|beta|rc)/i.test(String(v || ''));

// Neueste passende Version: stabile Versionen sehen nur stabile Releases, Betas alle.
export const neuesteVersion = (releases = [], eigene = '') =>
  releases
    .filter((r) => !r.draft && parseVersion(r.tag_name) && (istBeta(eigene) || !r.prerelease))
    .sort((a, b) => compareVersions(b.tag_name, a.tag_name))[0] || null;

// Android-App: Adresse der APK an einem Release. Ohne Signaturschlüssel entsteht ein Release ohne APK.
export const apkVon = (release) => ((release && release.assets) || []).find((a) => /android\.apk$/i.test(a.name))?.browser_download_url || null;

// Was die Suche ergibt: { neu } = Release zum Laden, { ohneApk } = neuere Version, die es für Android nicht gibt.
export const sucheErgebnis = (releases, eigene, android = false) => {
  const neuer = (r) => (r && compareVersions(r.tag_name, eigene) > 0 ? r : null);
  const neueste = neuer(neuesteVersion(releases, eigene));
  if (!android) return { neu: neueste, ohneApk: null };
  const neu = neuer(neuesteVersion(releases.filter(apkVon), eigene));
  return { neu, ohneApk: neu ? null : neueste };
};
