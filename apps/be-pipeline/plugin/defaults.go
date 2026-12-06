package plugin

import (
	_ "embed"
	"encoding/json"
	"slices"
)

// defaultsJSON is the default plugin config, defaults.json: the IDs of the plugins that are on
// until their switch is first flipped. scripts/plugins-gen.mjs reads the same file for the
// portfolio.
//
//go:embed defaults.json
var defaultsJSON []byte

// defaults is defaults.json as read.
type defaults struct {
	// On is the IDs of the plugins on by default; every other plugin is off until switched on.
	On []string `json:"on"`
}

// onByDefault is the On list of defaults.json, read once.
var onByDefault = mustReadDefaults(defaultsJSON)

func mustReadDefaults(data []byte) []string {
	var d defaults
	if err := json.Unmarshal(data, &d); err != nil {
		panic("plugin: defaults.json: " + err.Error())
	}
	return d.On
}

// OnByDefault reports whether the plugin with this ID is on until its switch is first flipped:
// whether the default plugin config (apps/be-pipeline/plugin/defaults.json) lists it.
func OnByDefault(id string) bool {
	return slices.Contains(onByDefault, id)
}
