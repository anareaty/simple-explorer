import { ItemView, Menu, setIcon, WorkspaceLeaf } from "obsidian";
import SimpleExplorer from "src/main";
import { BoolValueSuggester } from "src/suggesters/boolValueSuggester";
import { FolderSuggester } from "src/suggesters/folderSuggester";
import { MultiValueSuggester } from "src/suggesters/multiValueSuggester";
import { PropSuggester } from "src/suggesters/propSuggester";
import { TextValueSuggester } from "src/suggesters/textValueSuggester";
import { getMatchingPropFiles } from "src/utils/getMatchingFiles";
import { renderFileItem } from "src/utils/renderFileItem";

export const VIEW_TYPE_PROP_EXPLORER = "simple-tag-explorer-prop-view";


export class PropExplorerView extends ItemView {
  plugin: SimpleExplorer

  constructor(leaf: WorkspaceLeaf, plugin: SimpleExplorer) {
    super(leaf);
    this.plugin = plugin;
  }
  getViewType() {
    return VIEW_TYPE_PROP_EXPLORER;
  }
  getDisplayText() {
    return "Обзор свойств";
  }
  getIcon() {
    return "list-filter";
  }
  async onOpen() {
    const container = this.contentEl;
    renderPropExplorer(container, this.plugin)
  }
  async onClose() {
  }
};


export const activatePropExplorerView = async (plugin: SimpleExplorer) => {
  const { workspace } = plugin.app;
  let leaf = null;
  const leaves = workspace.getLeavesOfType(VIEW_TYPE_PROP_EXPLORER);
  if (leaves.length > 0) {
    leaf = leaves[0];
  } else {
    leaf = workspace.getLeftLeaf(false);
    await (leaf == null ? void 0 : leaf.setViewState({ type: VIEW_TYPE_PROP_EXPLORER, active: true }));
  }
  if (leaf) {
    workspace.revealLeaf(leaf);
  }
};





export const renderPropExplorer = (container: HTMLElement, plugin: SimpleExplorer) => {
  container.empty();
  



  let tagFolderContainer = container.createEl("div", {cls: "tag-folder-container nav-container"})

  let tagHeaderContainer = container.createEl("div", { cls: "tag-explorer-container nav-container" })
  let propValueContainer = container.createEl("div", { cls: "tag-explorer-container nav-container" });
  

  let selectedProp = plugin.settings.selectedProp
  //@ts-ignore
  let selectedPropInfo = plugin.app.metadataTypeManager.getPropertyInfo(selectedProp.toLowerCase());
  //@ts-ignore

  let selectedPropType = selectedPropInfo?.widget || selectedPropInfo?.type



  
  let propName = tagHeaderContainer.createEl("div", { cls: "tag-explorer-prop-name" });

  let propIcon = propName.createEl("div", { cls: "tag-explorer-prop-icon" })


  let propIconName = "file-question"

  if (selectedPropType == "text") {
    propIconName = "text"
  } else if (selectedPropType == "multitext") {
    propIconName = "list"
  } else if (selectedPropType == "tags") {
    propIconName = "tags"
  } else if (selectedPropType == "aliases") {
    propIconName = "forward"
  } else if (selectedPropType == "checkbox") {
    propIconName = "check-square"
  }


  setIcon(propIcon, propIconName)

  


  propName.createEl("span", { text: selectedProp, cls: "tag-explorer-prop-name-text" });
  
  
  

  let propSelectButton = tagHeaderContainer.createEl("button", {cls: "clickable-icon nav-action-button"})
  setIcon(propSelectButton, "chevron-down")
  propSelectButton.onclick = () => {
    new PropSuggester(plugin, container).open()
  }


  



  



  



  

  let propValue = propValueContainer.createEl("div", { cls: "tag-explorer-prop-value" });
  let valueSelectButton = propValueContainer.createEl("button", { cls: "clickable-icon nav-action-button" });
  
  setIcon(valueSelectButton, "chevron-down")
  valueSelectButton.onclick = () => {
    if (selectedPropType == "text") {
      new TextValueSuggester(plugin, container).open()
    } else if (selectedPropType == "multitext" || selectedPropType == "tags" || selectedPropType == "aliases") {
      new MultiValueSuggester(plugin, container, "select").open()
    } else if (selectedPropType == "checkbox") {
      new BoolValueSuggester(plugin, container).open();
    }
  }



  let selectedPropValue = plugin.settings.selectedPropValue

  if (selectedPropType == "text" || selectedPropType == "checkbox") {
    propValue.createEl("span", {text: plugin.settings.selectedPropValue, cls: "tag-explorer-prop-value-text"})
  } else if (selectedPropType == "multitext" || selectedPropType == "tags" || selectedPropType == "aliases") {
    if (!selectedPropValue) selectedPropValue = []
    for (let val of selectedPropValue) {
      let tagWrapper = propValue.createEl("div", { cls: "tag-explorer-tag-item" });
      let tagText = tagWrapper.createEl("div", { cls: "tag-explorer-tag-text", text: val });
      let tagRemove = tagWrapper.createEl("div", { cls: "tag-explorer-tag-remove" });
      setIcon(tagRemove, "x")

      tagRemove.onclick = () => {
          selectedPropValue = selectedPropValue.filter((t: string) => t != val);
          plugin.settings.selectedPropValue = selectedPropValue;
          plugin.saveSettings();
          renderPropExplorer(container, plugin);
      }
    }





    let tagPlusButton = propValueContainer.createEl("button", {cls: "clickable-icon nav-action-button"})
    setIcon(tagPlusButton, "plus")
    tagPlusButton.onclick = () => {
      new MultiValueSuggester(plugin, container, "plus").open()
    }



  }


  








  let sortButton = propValueContainer.createEl("button", {cls: "clickable-icon nav-action-button"})
  setIcon(sortButton, "sort-asc")


  let sort = plugin.settings.sort
  let sortDir = plugin.settings.sortDir
  let sortingProp = plugin.settings.sortingProp

  sortButton.onclick = (e) => {
    let menu = new Menu()
    
    menu.addItem(item => item
      .setTitle("По имени файла (от А до Я)")
      .setChecked(sort == "name" && sortDir == "asc")
      .onClick(() => {
        plugin.settings.sort = "name"
        plugin.settings.sortDir = "asc"
        plugin.saveSettings()
        renderPropExplorer(container, plugin)
      })
    )

    menu.addItem(item => item
      .setTitle("По имени файла (от Я до А)")
      .setChecked(sort == "name" && sortDir == "desc")
      .onClick(() => {
        plugin.settings.sort = "name"
        plugin.settings.sortDir = "desc"
        plugin.saveSettings()
        renderPropExplorer(container, plugin)
      })
    )

    menu.addSeparator()

    menu.addItem(item => item
      .setTitle("По времени последнего изменения (от новых к старым)")
      .setChecked(sort == "mtime" && sortDir == "asc")
      .onClick(() => {
        plugin.settings.sort = "mtime"
        plugin.settings.sortDir = "asc"
        plugin.saveSettings()
        renderPropExplorer(container, plugin)
      })
    )

    menu.addItem(item => item
      .setTitle("По времени последнего изменения (от старых к новым)")
      .setChecked(sort == "mtime" && sortDir == "desc")
      .onClick(() => {
        plugin.settings.sort = "mtime"
        plugin.settings.sortDir = "desc"
        plugin.saveSettings()
        renderPropExplorer(container, plugin)
      })
    )

    menu.addSeparator()

    menu.addItem(item => item
      .setTitle("По времени создания (от новых к старым)")
      .setChecked(sort == "ctime" && sortDir == "asc")
      .onClick(() => {
        plugin.settings.sort = "ctime"
        plugin.settings.sortDir = "asc"
        plugin.saveSettings()
        renderPropExplorer(container, plugin)
      })
    )

    menu.addItem(item => item
      .setTitle("По времени создания (от старых к новым)")
      .setChecked(sort == "ctime" && sortDir == "desc")
      .onClick(() => {
        plugin.settings.sort = "ctime"
        plugin.settings.sortDir = "desc"
        plugin.saveSettings()
        renderPropExplorer(container, plugin)
      })
    )

    menu.addSeparator()

    menu.addItem(item => item
      .setTitle("По выбранному свойству (по возрастанию)")
      .setChecked(sort == "custom" && sortDir == "asc")
      .onClick(() => {
        plugin.settings.sort = "custom"
        plugin.settings.sortDir = "asc"
        plugin.saveSettings()
        renderPropExplorer(container, plugin)
      })
    )

    menu.addItem(item => item
      .setTitle("По выбранному свойству (по убыванию)")
      .setChecked(sort == "custom" && sortDir == "desc")
      .onClick(() => {
        plugin.settings.sort = "custom"
        plugin.settings.sortDir = "desc"
        plugin.saveSettings()
        renderPropExplorer(container, plugin)
      })
    )


    menu.showAtMouseEvent(e)
  }





  




  

  let folderName = tagFolderContainer.createEl("div", {cls: "tag-explorer-folder-name"})

  let folderNameIcon = folderName.createEl("div", {cls: "tag-folder-icon"})

  setIcon(folderNameIcon, "folder")

  let forderNameText = plugin.settings.selectedFolder.replace(/\/$/, "") || "Все папки"

  folderName.append(forderNameText)



  let folderButtonContainer = tagFolderContainer.createEl("div", {cls: "tag-folder-button-container nav-buttons-container"})

  let folderSelectButton = folderButtonContainer.createEl("button", {cls: "clickable-icon nav-action-button"})
  setIcon(folderSelectButton, "chevron-down")
  folderSelectButton.onclick = () => {
    new FolderSuggester(plugin, container, "properties").open()
  }




  let tagItemsContainer = container.createEl("div", {cls: "tag-items-container"})
  

  let matchingFiles = getMatchingPropFiles(plugin, selectedProp, selectedPropType, selectedPropValue)



  



  if (sort == "custom") {
    if (sortDir == "asc") {
      matchingFiles.sort((a, b) => {
        let aNum = a.cache.frontmatter?.[sortingProp]
        let bNum = b.cache.frontmatter?.[sortingProp]
        if (aNum === undefined && bNum === undefined) {
          return a.file.basename.localeCompare(b.file.basename);
        }
        if (aNum === undefined) return 1
        if (bNum === undefined) return -1
        return aNum - bNum
      })
    } else {
      matchingFiles.sort((a, b) => {
        let aNum = a.cache.frontmatter?.[sortingProp]
        let bNum = b.cache.frontmatter?.[sortingProp]
        if (aNum === undefined && bNum === undefined) {
          return b.file.basename.localeCompare(a.file.basename);
        }
        if (aNum === undefined) return 1
        if (bNum === undefined) return -1
        return bNum - aNum
      })
    }
  } else if (sort == "mtime") {
    if (sortDir == "asc") {
      matchingFiles.sort((a, b) => {
        return a.file.stat.mtime - b.file.stat.mtime
      })
    } else {
      matchingFiles.sort((a, b) => {
        return b.file.stat.mtime - a.file.stat.mtime
      })
    }
  } else if (sort == "ctime") {
    if (sortDir == "asc") {
      matchingFiles.sort((a, b) => {
        return a.file.stat.ctime - b.file.stat.ctime
      })
    } else {
      matchingFiles.sort((a, b) => {
        return b.file.stat.ctime - a.file.stat.ctime
      })
    }
  } else {
    if (sortDir == "asc") {
      matchingFiles.sort((a, b) => {
        return a.file.basename.localeCompare(b.file.basename)
      })
    } else {
      matchingFiles.sort((a, b) => {
        return b.file.basename.localeCompare(a.file.basename)
      })
    }
  }


  let activeFile = plugin.app.workspace.getActiveFile()

  for (let item of matchingFiles) {
    let file = item.file
    let active = false
    if (file.path == activeFile?.path) {
      active = true
    }
    renderFileItem("properties", file, active, tagItemsContainer, container, plugin)
  }
}