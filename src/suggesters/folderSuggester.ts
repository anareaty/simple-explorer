import { SuggestModal } from "obsidian";
import SimpleExplorer from "src/main";
import { renderPropExplorer } from "src/views/propertyView";
import { renderTagExplorer } from "src/views/tagView";


export class FolderSuggester extends SuggestModal<string> {
  plugin: SimpleExplorer
  container: HTMLElement
  viewType: string

  constructor(plugin: SimpleExplorer, container: HTMLElement, viewType: string) {
    super(plugin.app);
    this.plugin = plugin;
    this.container = container;
    this.viewType = viewType
  }

  getSuggestions(query: string) {

    let folders = this.plugin.app.vault.getAllFolders();
    let folderNames = folders.map((f) => f.path)
    folderNames.unshift("");

    return folderNames.filter((val) => {
      return val.toLowerCase().includes(query.toLowerCase());
    });
  }
  async renderSuggestion(val: string, el: HTMLElement) {
    if (val === "")
      val = "/";
    el.append(val);
  }
  async onChooseSuggestion(val: string) {
    if (val || val === "") {
      val = val + "/"
      this.plugin.settings.selectedFolder = val;
      await this.plugin.saveSettings();
      if (this.viewType == "tags") {
        renderTagExplorer(this.container, this.plugin);
      } else {
        renderPropExplorer(this.container, this.plugin);
      } 
    }
  }
}