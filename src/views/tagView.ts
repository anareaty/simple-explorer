import { ItemView, Menu, setIcon, WorkspaceLeaf } from "obsidian";
import SimpleExplorer from "src/main";
import { FolderSuggester } from "src/suggesters/folderSuggester";
import { TagSuggester } from "src/suggesters/tagSuggester";
import { getMatchingFiles } from "src/utils/getMatchingFiles";
import { renderFileItem } from "src/utils/renderFileItem";

export const VIEW_TYPE_TAG_EXPLORER = "simple-tag-explorer-view";


export class TagExplorerView extends ItemView {

  plugin: SimpleExplorer

  constructor(leaf: WorkspaceLeaf, plugin: SimpleExplorer) {
    super(leaf);
    this.plugin = plugin;
  }
  getViewType() {
    return VIEW_TYPE_TAG_EXPLORER;
  }
  getDisplayText() {
    return "Обзор тэгов";
  }
  getIcon() {
    return "tag";
  }
  async onOpen() {
    const container = this.contentEl;
    renderTagExplorer(container, this.plugin)
  }
  async onClose() {
  }
};


export const activateTagExplorerView = async (plugin: SimpleExplorer) => {
  const { workspace } = plugin.app;
  let leaf = null;
  const leaves = workspace.getLeavesOfType(VIEW_TYPE_TAG_EXPLORER);
  if (leaves.length > 0) {
    leaf = leaves[0];
  } else {
    leaf = workspace.getLeftLeaf(false);
    await (leaf == null ? void 0 : leaf.setViewState({ type: VIEW_TYPE_TAG_EXPLORER, active: true }));
  }
  if (leaf) {
    workspace.revealLeaf(leaf);
  }
};




export const renderTagExplorer = (container: HTMLElement, plugin: SimpleExplorer) => {
  container.empty();
  
  let selectedTags = plugin.settings.selectedTags


  let tagFolderContainer = container.createEl("div", {cls: "tag-folder-container nav-container"})

  let tagHeaderContainer = container.createEl("div", {cls: "tag-explorer-container nav-container"})
  
  


  let tagList = tagHeaderContainer.createEl("div", {cls: "tag-explorer-tags"})
  
  for (let tag of selectedTags) {
    let tagWrapper = tagList.createEl("div", {cls: "tag-explorer-tag-item"})
    let tagText = tagWrapper.createEl("div", {cls: "tag-explorer-tag-text", text: tag})
    let tagRemove = tagWrapper.createEl("div", {cls: "tag-explorer-tag-remove"})
    setIcon(tagRemove, "x")

    tagRemove.onclick = () => {
      plugin.settings.selectedTags = plugin.settings.selectedTags.filter(t => t.replace("#", "") != tag.replace("#", ""))
      plugin.saveSettings()
      renderTagExplorer(container, plugin)
    }

  }

  if (selectedTags.length == 0) {
    tagList.createEl("span", {text: "Не выбрано ни одного тэга.", cls: "tag-explorer-placeholder"})
  }


  let tagHeader = tagHeaderContainer.createEl("div", {cls: "tag-explorer-header nav-buttons-container"})

  let tagSelectButton = tagHeader.createEl("button", {cls: "clickable-icon nav-action-button"})
  setIcon(tagSelectButton, "chevron-down")
  tagSelectButton.onclick = () => {
    new TagSuggester(plugin, container, "select").open()
  }



  let tagPlusButton = tagHeader.createEl("button", {cls: "clickable-icon nav-action-button"})
  setIcon(tagPlusButton, "plus")
  tagPlusButton.onclick = () => {
    new TagSuggester(plugin, container, "plus").open()
  }


  let sortButton = tagHeader.createEl("button", {cls: "clickable-icon nav-action-button"})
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
        renderTagExplorer(container, plugin)
      })
    )

    menu.addItem(item => item
      .setTitle("По имени файла (от Я до А)")
      .setChecked(sort == "name" && sortDir == "desc")
      .onClick(() => {
        plugin.settings.sort = "name"
        plugin.settings.sortDir = "desc"
        plugin.saveSettings()
        renderTagExplorer(container, plugin)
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
        renderTagExplorer(container, plugin)
      })
    )

    menu.addItem(item => item
      .setTitle("По времени последнего изменения (от старых к новым)")
      .setChecked(sort == "mtime" && sortDir == "desc")
      .onClick(() => {
        plugin.settings.sort = "mtime"
        plugin.settings.sortDir = "desc"
        plugin.saveSettings()
        renderTagExplorer(container, plugin)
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
        renderTagExplorer(container, plugin)
      })
    )

    menu.addItem(item => item
      .setTitle("По времени создания (от старых к новым)")
      .setChecked(sort == "ctime" && sortDir == "desc")
      .onClick(() => {
        plugin.settings.sort = "ctime"
        plugin.settings.sortDir = "desc"
        plugin.saveSettings()
        renderTagExplorer(container, plugin)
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
        renderTagExplorer(container, plugin)
      })
    )

    menu.addItem(item => item
      .setTitle("По выбранному свойству (по убыванию)")
      .setChecked(sort == "custom" && sortDir == "desc")
      .onClick(() => {
        plugin.settings.sort = "custom"
        plugin.settings.sortDir = "desc"
        plugin.saveSettings()
        renderTagExplorer(container, plugin)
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
    new FolderSuggester(plugin, container, "tags").open()
  }




  let tagItemsContainer = container.createEl("div", {cls: "tag-items-container"})
  

  let matchingFiles = getMatchingFiles(plugin, selectedTags)



  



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
    renderFileItem("tags", file, active, tagItemsContainer, container, plugin)
  }
}