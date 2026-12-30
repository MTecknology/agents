// Remove extremely bad models from the catalog.
import { Plugin } from "@opencode/plugin"

function normalize(value: unknown): string {
  return typeof value === "string" ? value.toLowerCase().replace(/[^a-z0-9]/g, "") : ""
}

export default Plugin.define({
  id: "blacklist-models",
  async setup(ctx) {
    await ctx.model.transform((editor) => {
      for (const model of editor.list()) {
        const fields = [model.id, model.name, model.family]

	// Disable: Muse Ember
	// Puts all effort into arguing against correction
        if (fields.some((field) => normalize(field).includes("museember"))) {
          editor.remove(model.providerID, model.id)
        }

	// Disable: Fable
	// One of the most expensive models, with zero gains over others
        if (fields.some((field) => normalize(field).includes("fable"))) {
          editor.remove(model.providerID, model.id)
        }
      }
    })
  },
})
