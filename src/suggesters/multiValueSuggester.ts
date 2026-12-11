import { SuggestModal } from "obsidian"
import SimpleExplorer from "src/main"
import { renderPropExplorer } from "src/views/propertyView"

export class MultiValueSuggester extends SuggestModal<string> {

  plugin: SimpleExplorer 
  container: HTMLElement 
  mode: string

  constructor(plugin: SimpleExplorer, container: HTMLElement, mode: string) {
    super(plugin.app)
    this.plugin = plugin
    this.container = container
    this.mode = mode
  }


  getSuggestions(query: string) {

    let selectedPropValue = this.plugin.settings.selectedPropValue
    if (!selectedPropValue || !Array.isArray(selectedPropValue)) selectedPropValue = []

    let allValues = []

    let files = this.plugin.app.vault.getMarkdownFiles()

    for (let file of files) {
      let selectedFolder = this.plugin.settings.selectedFolder
      if (selectedFolder == "/") selectedFolder = ""
      if (!file.path.startsWith(selectedFolder)) continue

      let cache = this.plugin.app.metadataCache.getFileCache(file)

      
      let values = cache?.frontmatter?.[this.plugin.settings.selectedProp]



      if (values) {


        if (this.mode == "plus") {
          let matching = false
          for (let value of values) {
            if (selectedPropValue.find((v: string) => v == value)) {
              matching = true
            }
          }

          if (!matching) continue
        }
        
        for (let value of values) {
          if (!selectedPropValue.find((v: string) => v == value)) {
            allValues.push(value)
          }
        }
      }


    }

    allValues = Array.from(new Set(allValues))
    allValues.sort()

    if (this.mode == "select") {
      

      if (this.plugin.settings.selectedPropValue[0] != "ПУСТОЕ ЗНАЧЕНИЕ") {
        allValues.unshift("ПУСТОЕ ЗНАЧЕНИЕ")
      }

      if (this.plugin.settings.selectedPropValue[0] != "НЕТ СВОЙСТВА") {
        allValues.unshift("НЕТ СВОЙСТВА")
      }


      if (this.plugin.settings.selectedPropValue.length > 0) {
        allValues.unshift("ОЧИСТИТЬ")
      }
    }

    return allValues.filter((val) =>
    val.toLowerCase().includes(query.toLowerCase())
  )
  }

  renderSuggestion(val: string, el: HTMLElement) {
    el.createEl('div', { text: val });
  }

  onChooseSuggestion(val: string) {

    if (val == "ОЧИСТИТЬ") {
      this.plugin.settings.selectedPropValue = []
    } else if (this.mode == "plus") {
      this.plugin.settings.selectedPropValue.push(val)
    } else {
      this.plugin.settings.selectedPropValue = [val]
    }
    
    this.plugin.saveSettings()
    renderPropExplorer(this.container, this.plugin)
  }
}