import { SuggestModal } from "obsidian"
import SimpleExplorer from "src/main"
import { renderPropExplorer } from "src/views/propertyView"

export class PropSuggester extends SuggestModal<string> {
  properties: any
  plugin: SimpleExplorer
  container: HTMLElement

  constructor(plugin: SimpleExplorer, container: HTMLElement) {
    super(plugin.app)
    this.plugin = plugin
    this.container = container
  }

  getSuggestions(query: string) {
    //@ts-ignore
    this.properties = this.plugin.app.metadataTypeManager.getAllProperties()

    
    let props = Object.keys(this.properties)
    props = props.sort()
    return props.filter(
      (prop) => {
        let type = this.properties[prop].widget || this.properties[prop].type
        return prop.toLowerCase().includes(query.toLowerCase()) && 
          (type == "text" ||
          type == "multitext" ||
          type == "tags" ||
          type == "aliases" ||
          type == "checkbox")
      }
    );
  }

  renderSuggestion(val: string, el: HTMLElement) {
    el.createEl('div', { text: val });
  }

  onChooseSuggestion(val: string) {
    if (this.plugin.settings.selectedProp != this.properties[val].name) {
      this.plugin.settings.selectedProp = this.properties[val].name
      let type = this.properties[val].type
      if (type == "multitext") {
        this.plugin.settings.selectedPropValue = [];
      } else {
        this.plugin.settings.selectedPropValue = "";
      }

      this.plugin.saveSettings()
      renderPropExplorer(this.container, this.plugin)
    }
  }
}