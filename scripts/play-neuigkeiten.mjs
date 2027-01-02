// Text „Neuigkeiten“ für Google Play aus dem CHANGELOG: node scripts/play-neuigkeiten.mjs <version> <ordner>
// Google erlaubt 500 Zeichen je Sprache. Es kommen ganze Punkte hinein, so viele passen.
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

export function neuigkeiten(changelog, version, max = 500) {
  const teil = changelog.split(/^## /m).find((s) => s.startsWith(`[${version}]`)) || '';
  const punkte = teil.split('\n').slice(1).filter((z) => z.startsWith('- ')).map((z) => z.trim().replace(/\*\*|`/g, ''));
  const mehr = '\n- Und mehr';
  let text = '';
  for (const [i, p] of punkte.entries()) {
    const neu = text ? `${text}\n${p}` : p;
    if (neu.length + (i < punkte.length - 1 ? mehr.length : 0) > max) {
      return text ? text + mehr : `${p.slice(0, max - 1).trimEnd()}…`;
    }
    text = neu;
  }
  return text || 'Verbesserungen und Fehlerbehebungen.';
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [version, ordner] = process.argv.slice(2);
  const text = neuigkeiten(await readFile('CHANGELOG.md', 'utf8'), version);
  await mkdir(ordner, { recursive: true });
  await writeFile(`${ordner}/whatsnew-de-DE`, text);
  console.log(text);
}
