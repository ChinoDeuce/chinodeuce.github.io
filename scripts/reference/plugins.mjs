import { onByDefault } from "../plugins-gen.mjs";
// The plugins reference: every folder in plugins/, with its parts and what its Go part registers.
import {
  exists,
  listed,
  pluginIds,
  pluginLink,
  registrationOf,
  summaryOf,
} from "../reference-source.mjs";

/** The parts a plugin has, as their folder names, in a fixed order. */
const PARTS = ["be-pipeline", "client-pipeline", "portfolio", "shared"];

/** What a plugin without a Go part registers: nothing, so it's named by its ID. */
const NO_GO_PART = { name: "", description: "", requires: [], needsLLM: false };

/**
 * The short facts after a plugin's description: its parts, its switch (on by default when the
 * default plugin config lists it) and what it builds on.
 */
function factsOf(reg, parts, on) {
  return [
    `parts: ${listed(parts.map((p) => `\`${p}\``))}`,
    on ? "on by default" : "off by default",
    reg.requires.length > 0 ? `requires ${listed(reg.requires.map(pluginLink))}` : "",
    reg.needsLLM ? "an LLM feature as a whole (`NeedsLLM`)" : "",
  ].filter(Boolean);
}

/** One plugin's entry: its name, ID, description and facts. */
async function entry(id, defaults) {
  const reg = (await registrationOf(id)) ?? NO_GO_PART;
  const parts = PARTS.filter((part) => exists(`plugins/${id}/${part}`));
  const about = reg.description || (await summaryOf(`plugins/${id}/docs/README.md`));
  return `- **${reg.name || id}** (${pluginLink(id)}): ${about} *${factsOf(reg, parts, defaults.has(id)).join("; ")}.*`;
}

export default {
  title: "Plugins",
  summary:
    "Every plugin in `plugins/`, with the name and description its Go part gives the Plugins settings page, its parts, and the plugins it requires.",
  async body() {
    const [ids, defaults] = await Promise.all([pluginIds(), onByDefault()]);
    return (await Promise.all(ids.map((id) => entry(id, defaults)))).join("\n");
  },
};
