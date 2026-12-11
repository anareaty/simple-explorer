import { SuggestModal } from "obsidian"
import SimpleExplorer from "src/main"
import { getMatchingFiles } from "src/utils/getMatchingFiles"
import { renderTagExplorer } from "src/views/tagView"

export class TagSuggester extends SuggestModal<string> {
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

    let selectedTags = this.plugin.settings.selectedTags


    let allTags

    if (this.mode == "select") {
      //@ts-ignore
      allTags = Object.keys(this.plugin.app.metadataCache.getTags())
    } else {

      allTags = []
      let allTagsList = []

      let matchingFiles = getMatchingFiles(this.plugin, selectedTags)

      for (let item of matchingFiles) {

        let cache = item.cache
        let tags = cache.tags 
        let fmTags = cache.frontmatter?.tags

        if (tags) {
          for (let t of tags) {
            allTagsList.push("#" + t.tag.replace("#", ""))
          }
        }

        if (fmTags) {
          for (let tag of fmTags) {
            allTagsList.push("#" + tag.replace("#", ""))
          }
        }
      }

      allTags = Array.from(new Set(allTagsList))
    }


    if (this.mode == "select") {
      allTags.unshift("БЕЗ ТЭГОВ")
    }
    
    




    

    return allTags.filter((tag) =>
      tag.replace("#", "").toLowerCase().includes(query.replace("#", "").toLowerCase()) && !selectedTags.find(t => t.replace("#", "") == tag.replace("#", ""))
    );
  }

  renderSuggestion(tag: string, el: HTMLElement) {
    el.createEl('div', { text: tag });
  }

  onChooseSuggestion(tag: string) {

    if (this.mode == "plus") {
      this.plugin.settings.selectedTags.push("#" + tag.replace("#", ""))
    } else {
      this.plugin.settings.selectedTags = ["#" + tag.replace("#", "")]
    }
    
    this.plugin.saveSettings()
    renderTagExplorer(this.container, this.plugin)
  }
}