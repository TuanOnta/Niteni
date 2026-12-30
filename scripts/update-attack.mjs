// Turns MITRE's ATT&CK data into the small file Niteni ships with.
//
//   node scripts/update-attack.mjs path/to/enterprise-attack.json
//
// Download the input from https://github.com/mitre-attack/attack-stix-data.
// The result is a new file named after its version. Files for older versions
// stay, because old assessments still refer to them.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const input = process.argv[2];
if (!input) {
  console.error("Usage: node scripts/update-attack.mjs path/to/enterprise-attack.json");
  process.exit(1);
}

const { objects } = JSON.parse(readFileSync(input, "utf8"));
const active = (object) => !object.revoked && !object.x_mitre_deprecated;
const id = (object) =>
  object.external_references.find((ref) => ref.source_name === "mitre-attack").external_id;

const collection = objects.find((object) => object.type === "x-mitre-collection");
const matrix = objects.find((object) => object.type === "x-mitre-matrix" && active(object));
const byRef = new Map(objects.map((object) => [object.id, object]));

const tactics = matrix.tactic_refs.map((ref) => byRef.get(ref));
const tacticId = new Map(tactics.map((tactic) => [tactic.x_mitre_shortname, id(tactic)]));
const order = tactics.map(id);

const techniques = objects
  .filter((object) => object.type === "attack-pattern" && active(object))
  .map((object) => ({
    id: id(object),
    name: object.name,
    tactics: object.kill_chain_phases
      .map((phase) => tacticId.get(phase.phase_name))
      .sort((a, b) => order.indexOf(a) - order.indexOf(b)),
  }))
  .sort((a, b) => (a.id < b.id ? -1 : 1));

// One entry per line keeps the difference between two versions readable.
const lines = (items) => items.map((item) => `    ${JSON.stringify(item)}`).join(",\n");
const version = collection.x_mitre_version;
const output = `{
  "version": ${JSON.stringify(version)},
  "tactics": [
${lines(tactics.map((tactic) => ({ id: id(tactic), name: tactic.name })))}
  ],
  "techniques": [
${lines(techniques)}
  ]
}
`;

const folder = join(dirname(fileURLToPath(import.meta.url)), "../crates/core/data/attack");
const file = join(folder, `enterprise-${version}.json`);
if (existsSync(file) && readFileSync(file, "utf8") !== output) {
  console.error(`${file} exists and is different. Published versions must not change.`);
  process.exit(1);
}
mkdirSync(folder, { recursive: true });
writeFileSync(file, output);
console.log(
  `ATT&CK ${version}: ${tactics.length} tactics, ${techniques.length} techniques and sub-techniques`,
);
