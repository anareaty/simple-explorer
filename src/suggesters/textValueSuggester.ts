import { SuggestModal } from "obsidian"
import SimpleExplorer from "src/main"
import { renderPropExplorer } from "src/views/propertyView"

export class TextValueSuggester extends SuggestModal<string> {
  plugin: SimpleExplorer 
  container: HTMLElement

  constructor(plugin: SimpleExplorer, container: HTMLElement) {
    super(plugin.app)
    this.plugin = plugin
    this.container = container
  }

  getSuggestions(query: string) {

    let values = []
    let files = this.plugin.app.vault.getMarkdownFiles()

    for (let file of files) {
      let selectedFolder = this.plugin.settings.selectedFolder
      if (selectedFolder == "/") selectedFolder = ""
      if (!file.path.startsWith(selectedFolder)) continue

      let cache = this.plugin.app.metadataCache.getFileCache(file)
      let value = cache?.frontmatter?.[this.plugin.settings.selectedProp]

      if (value) {
        values.push(value)
      }


    }

    values.unshift("ПУСТОЕ ЗНАЧЕНИЕ")
    values.unshift("НЕТ СВОЙСТВА")

    if (this.plugin.settings.selectedPropValue) {
      values.unshift("ОЧИСТИТЬ")
    }

    
    
    
    
    
    return values.filter(
      (val) => val.toLowerCase().includes(query.toLowerCase()) && val != this.plugin.settings.selectedPropValue
    );
  }

  renderSuggestion(val: string, el: HTMLElement) {
    el.createEl('div', { text: val });
  }

  onChooseSuggestion(val: string) {
    if (val == "ОЧИСТИТЬ") val = ""
    if (this.plugin.settings.selectedPropValue != val) {
      this.plugin.settings.selectedPropValue = val;
      this.plugin.saveSettings();
      renderPropExplorer(this.container, this.plugin);
    }
  }
}