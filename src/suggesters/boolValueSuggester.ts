import { SuggestModal } from "obsidian";
import SimpleExplorer from "src/main";
import { renderPropExplorer } from "src/views/propertyView";

export class BoolValueSuggester extends SuggestModal<string> {
  plugin: SimpleExplorer
  container: HTMLElement

  constructor(plugin: SimpleExplorer, container: HTMLElement) {
    super(plugin.app)
    this.plugin = plugin
    this.container = container
  }
  getSuggestions(query: string) {
    let values = ["true", "false", "null", "undefined", "not true", "true or false", "true or false or null"]

    if (this.plugin.settings.selectedPropValue) {
      values.unshift("ОЧИСТИТЬ")
    }

    return values.filter(
      (val) => val.toLowerCase().includes(query.toLowerCase()) && val != this.plugin.settings.selectedPropValue
    );
  }
  renderSuggestion(val: string, el: HTMLElement) {
    el.createEl("div", { text: val });
  }
  onChooseSuggestion(val: string) {
    if (val == "ОЧИСТИТЬ") val = ""
    if (this.plugin.settings.selectedPropValue != val) {
      this.plugin.settings.selectedPropValue = val;
      this.plugin.saveSettings();
      renderPropExplorer(this.container, this.plugin);
    }
  }
};