import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import test from "node:test";

const templateRoot = new URL("../", import.meta.url);

async function render() {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);

  return worker.fetch(
    new Request("http://localhost/", {
      headers: { accept: "text/html" },
    }),
    {
      ASSETS: {
        fetch: async () => new Response("Not found", { status: 404 }),
      },
    },
    {
      waitUntil() {},
      passThroughOnException() {},
    },
  );
}

test("server-renders the Robe chromatic atlas", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  assert.match(html, /<title>Robe — Atlas chromatique du vin<\/title>/i);
  assert.match(html, /Atlas chromatique du vin/);
  assert.match(html, /Jaune-vert/);
  assert.match(html, /Blancs/);
  assert.match(html, /Rosés/);
  assert.match(html, /Rouges/);
  assert.match(html, /Macération/);
  assert.match(html, /manifest\.webmanifest/);
  assert.match(html, /og\.png/);
  assert.doesNotMatch(html, /codex-preview|Building your site/i);
});

test("ships product metadata and removes the disposable preview", async () => {
  const [page, layout, packageJson, manifest] = await Promise.all([
    readFile(new URL("../app/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/layout.tsx", import.meta.url), "utf8"),
    readFile(new URL("../package.json", import.meta.url), "utf8"),
    readFile(new URL("../public/manifest.webmanifest", import.meta.url), "utf8"),
  ]);

  assert.match(page, /<RobeApp \/>/);
  assert.match(layout, /Robe — Atlas chromatique du vin/);
  assert.match(layout, /lang="fr"/);
  assert.doesNotMatch(packageJson, /react-loading-skeleton/);

  const parsedManifest = JSON.parse(manifest);
  assert.equal(parsedManifest.name, "Robe — Atlas chromatique du vin");
  assert.equal(parsedManifest.display, "standalone");
  assert.equal(parsedManifest.lang, "fr");

  await assert.rejects(access(new URL("../app/_sites-preview", templateRoot)));
});
