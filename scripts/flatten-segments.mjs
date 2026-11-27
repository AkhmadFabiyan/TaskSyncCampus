// Post-build: Next 16.4 static export writes prefetch segments as `<route>/__next.<route>/__PAGE__.txt`,
// but the client router requests `<route>/__next.<route>.__PAGE__.txt`. Copy each to the requested name.
// shortcut: works around an export/router naming mismatch; remove once `next build` emits the flat names itself.
import { copyFileSync, existsSync, readdirSync, statSync } from "node:fs";
import { basename, dirname, join } from "node:path";

const OUT = new URL("../out/", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");
let copied = 0;

const walk = (dir) => {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (!statSync(p).isDirectory()) continue;
    if (f.startsWith("__next.")) {
      for (const child of readdirSync(p)) {
        const src = join(p, child);
        if (!statSync(src).isFile()) continue;
        const dest = join(dirname(p), `${basename(p)}.${child}`);
        if (!existsSync(dest)) { copyFileSync(src, dest); copied++; }
      }
    }
    walk(p);
  }
};

walk(OUT);
console.log(`Flattened ${copied} prefetch segment files.`);
