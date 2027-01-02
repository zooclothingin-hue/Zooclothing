import { build, transform } from "esbuild";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const web = new URL("../web/", import.meta.url);

// Bundle the storefront's synchronous imports. Keep the editor, auth and
// product tools separate so the browser fetches them only when needed.
export async function storefrontBuild() {
  const html = await readFile(new URL("index.html", web), "utf8");
  const links = [...html.matchAll(/<link rel="stylesheet" href="([^"]+\.css)">/g)];
  const css = await Promise.all(links.map((m) => readFile(new URL(m[1], web), "utf8")));
  const styles = await transform(css.join("\n"), { loader: "css", minify: true });
  const {
    outputFiles: [app],
  } = await build({
    entryPoints: [fileURLToPath(new URL("app.js", web))],
    write: false,
    format: "esm",
    target: "es2022",
    minify: true,
    bundle: true,
    plugins: [
      {
        name: "lazy-modules",
        setup(b) {
          b.onResolve({ filter: /^\.\// }, (args) =>
            args.kind === "dynamic-import" ? { path: args.path, external: true } : undefined,
          );
        },
      },
    ],
  });
  let index = html;
  for (const [i, link] of links.entries()) {
    index = index.replace(link[0], i === 0 ? '<link rel="stylesheet" href="store.css">' : "");
  }
  return { "index.html": index, "store.css": styles.code, "app.js": app.contents };
}
