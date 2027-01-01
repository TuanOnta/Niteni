// Writes the licenses of everything that is inside the program into a folder.
// Every download of Niteni comes with it, because most licenses ask for that.
//
//   node scripts/licenses.mjs path/to/folder
//
// Run `npm ci` in web/ first. The script stops if a package has no license text.

import { execFileSync } from "node:child_process";
import { copyFileSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const folder = process.argv[2];
if (!folder) {
  console.error("Usage: node scripts/licenses.mjs path/to/folder");
  process.exit(1);
}

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

// The same systems as in deny.toml. All downloads get the same list.
const SYSTEMS = [
  "x86_64-pc-windows-msvc",
  "x86_64-unknown-linux-gnu",
  "x86_64-apple-darwin",
  "aarch64-apple-darwin",
];

// Packages that only help to build, but bring C code that ends up in the program. The
// license of that code is in this folder of the package.
const C_CODE = { "openssl-src": "openssl", "sqlcipher-src": "sqlcipher" };

// These packages came without the text. It was taken from their source, at the same version.
const TEXT_IS_ELSEWHERE = { "ts-rs": "ts-rs.txt", "ts-rs-macros": "ts-rs.txt" };

// They build the web app, and leave a few lines of their own in it.
const LEFT_IN_THE_WEB_APP = ["rolldown", "tailwindcss", "vite"];

const NOT_CODE = [
  ["MITRE ATT&CK, names and IDs of techniques", "crates/core/data/attack/LICENSE.txt"],
  ["Plus Jakarta Sans, the typeface", "web/src/fonts/OFL.txt"],
  ["The lessons of Niteni", "content/LICENSE"],
];

// Types are gone once the web app is built.
const ONLY_TYPES = /^(@types\/|csstype$)/;

const IS_LICENSE = /^(licen[cs]e|unlicense|copying|copyright|notice)/i;

function licensesIn(directory) {
  return readdirSync(directory, { withFileTypes: true })
    .filter((entry) => entry.isFile() && IS_LICENSE.test(entry.name))
    .map((entry) => readFileSync(join(directory, entry.name), "utf8"));
}

function rustPackages() {
  const output = execFileSync(
    "cargo",
    [
      ...["metadata", "--format-version=1", "--locked"],
      ...SYSTEMS.flatMap((system) => ["--filter-platform", system]),
    ],
    { cwd: root, maxBuffer: 2 ** 28 },
  );
  const { packages, resolve } = JSON.parse(output);
  const byId = new Map(packages.map((item) => [item.id, item]));
  const needs = new Map(resolve.nodes.map((node) => [node.id, node.deps]));

  // A set may grow while it is read, so this also finds what the packages need themselves.
  const inside = new Set([packages.find((item) => item.name === "niteni").id]);
  for (const id of inside) {
    for (const { pkg, dep_kinds } of needs.get(id)) {
      const isInside = dep_kinds.some(({ kind }) => kind === null);
      if (isInside || byId.get(pkg).name in C_CODE) inside.add(pkg);
    }
  }

  return [...inside]
    .map((id) => byId.get(id))
    .filter((item) => item.source)
    .map(({ name, version, license, manifest_path }) => {
      const directory = dirname(manifest_path);
      const texts = licensesIn(directory);
      if (name in C_CODE) texts.push(...licensesIn(join(directory, C_CODE[name])));
      if (name in TEXT_IS_ELSEWHERE) {
        texts.push(readFileSync(join(root, "scripts/licenses", TEXT_IS_ELSEWHERE[name]), "utf8"));
      }
      return { name, version, license, texts };
    });
}

function webPackages() {
  const { packages } = JSON.parse(readFileSync(join(root, "web/package-lock.json"), "utf8"));
  return Object.entries(packages)
    .map(([path, item]) => ({ ...item, path, name: path.replace(/^.*node_modules\//, "") }))
    .filter(({ path, name, dev }) => path && (!dev || LEFT_IN_THE_WEB_APP.includes(name)))
    .filter(({ name }) => !ONLY_TYPES.test(name))
    .map(({ path, name, version, license }) => {
      // Vite adds the licenses of everything it needs to run, and none of that is in the app.
      const texts = licensesIn(join(root, "web", path)).map(
        (text) => text.split("# Licenses of bundled dependencies")[0],
      );
      return { name, version, license, texts };
    });
}

const packages = [...rustPackages(), ...webPackages()].sort((a, b) =>
  a.name.localeCompare(b.name, "en"),
);

const problems = [
  ...packages.filter(({ texts }) => texts.length === 0).map(({ name }) => `${name} has no license text.`),
  ...[...Object.keys(C_CODE), ...LEFT_IN_THE_WEB_APP]
    .filter((expected) => !packages.some(({ name }) => name === expected))
    .map((name) => `${name} isn't used any more. What took its place?`),
];
if (problems.length > 0) {
  console.error(problems.join("\n"));
  process.exit(1);
}

// Many packages share a text word for word, so each text is written once.
const shared = new Map();
function add(owner, text) {
  const words = text.replace(/\s+/g, " ").trim();
  const entry = shared.get(words) ?? { text: text.replaceAll("\r\n", "\n").trim(), owners: [] };
  shared.set(words, { ...entry, owners: [...new Set([...entry.owners, owner])] });
}
for (const { name, version, texts } of packages) {
  for (const text of texts) add(`${name} ${version}`, text);
}
for (const [name, path] of NOT_CODE) add(name, readFileSync(join(root, path), "utf8"));

const line = "=".repeat(80);
const output = `Niteni contains work by others. These are their names and their licenses.

Niteni itself is under the Apache License 2.0, in the file LICENSE. Rust's own library is
in a file of its own, rust-library.html.

${line}
${packages.map(({ name, version, license }) => `${name} ${version}: ${license}`).join("\n")}
${[...shared.values()]
  .map(({ owners, text }) => `\n${line}\n${owners.join("\n")}\n${line}\n\n${text}\n`)
  .join("")}`;

mkdirSync(folder, { recursive: true });
writeFileSync(join(folder, "packages.txt"), output);

const rust = execFileSync("rustc", ["--print", "sysroot"], { cwd: root, encoding: "utf8" }).trim();
copyFileSync(
  join(rust, "share/doc/rust/COPYRIGHT-library.html"),
  join(folder, "rust-library.html"),
);

console.log(`${packages.length} packages, ${shared.size} license texts, in ${folder}`);
