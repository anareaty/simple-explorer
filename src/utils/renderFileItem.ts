import { Menu, Notice, TFile } from "obsidian"
import SimpleExplorer from "src/main"
import { renderPropExplorer } from "src/views/propertyView"
import { renderTagExplorer } from "src/views/tagView"

export const renderFileItem = (viewType: string, file: TFile, active: boolean, tagItemsContainer: HTMLElement, container: HTMLElement, plugin: SimpleExplorer) => {


  const renderExplorer = (viewType: string, container: HTMLElement, plugin: SimpleExplorer) => {
    if (viewType == "tags") {
      renderTagExplorer(container, plugin);
    } else if (viewType == "properties") {
      renderPropExplorer(container, plugin);
    }
  }


  if (!(file instanceof TFile)) return

  let outer = tagItemsContainer.createEl("div", {cls: "tree-item nav-file"})
  let self = outer.createEl("div", {cls: "tree-item-self is-clickable nav-file-title tappable tag-explorer-item-self"})
  
  self.setAttribute("data-path", file.path)

  if (active) {
    self.classList.add("is-active")
  }
  
  let inner = self.createEl("div", {cls: "tree-item-inner nav-file-title-content", text: file.basename})

  inner.onblur = async () => {
    let value = inner.innerText
    inner.setAttribute("contenteditable", "false")

    if (value != file.basename) {
      const dir = file.parent?.path || ""
      const ext = file.extension;
      let newName = `${value}.${ext}`;
      let newPath = dir ? `${dir}/${newName}` : newName;

      let existingFile = plugin.app.vault.getAbstractFileByPath(newPath)

      if (!existingFile) {
        await plugin.app.vault.rename(file, newPath)
      } else {
        new Notice("Файл с таким именем уже существует")
      }
    }
  }

  self.onclick = (e) => {
    let leaf
    if (e.ctrlKey) {
      if (e.altKey) {
        if (e.shiftKey) {
          leaf = plugin.app.workspace.getLeaf("window")
        } else {
          leaf = plugin.app.workspace.getLeaf("split")
        }
      } else {
        leaf = plugin.app.workspace.getLeaf("tab")
      }
    } else {
      leaf = plugin.app.workspace.getLeaf()
    }
    leaf.openFile(file)
  }

  self.oncontextmenu = (e) => {
    const menu = new Menu();

    menu.addItem((item) => item
    .setTitle("Открыть в новой вкладке")
    .setIcon("file-plus")
    .setSection("open")
    .onClick(() => plugin.app.workspace.getLeaf("tab").openFile(file)));

    menu.addItem((item) => item
    .setTitle("Открыть в области справа")
    .setIcon("separator-vertical")
    .setSection("open")
    .onClick(() => plugin.app.workspace.getLeaf("split", "vertical").openFile(file)));


    menu.addItem((item) => item
    .setTitle("Создать копию")
    .setIcon("files")
    .setSection("action")
    .onClick(async () => {
      const dir = file.parent?.path || ""
      const ext = file.extension;
      const baseName = file.basename;
      let counter = 1;
      let newName = `${baseName} ${counter}.${ext}`;
      let newPath = dir ? `${dir}/${newName}` : newName;
      
      while (plugin.app.vault.getAbstractFileByPath(newPath)) {
        counter++;
        newName = `${baseName} ${counter}.${ext}`;
        newPath = dir ? `${dir}/${newName}` : newName;
      }
      try {
        let newfile = await plugin.app.vault.copy(file, newPath)
        //@ts-ignore
        await plugin.app.metadataCache.computeMetadataAsync(newfile)
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        new Notice(`Duplicate failed: ${message}`);
      }
      renderExplorer(viewType, container, plugin);
    }));



    menu.addItem((item) => item
    .setTitle("Переименовать")
    .setIcon("pencil")
    .setSection("danger")
    .onClick(() => {
      inner.setAttribute("contenteditable", "true")
      inner.focus()
      let range = document.createRange()
      range.selectNodeContents(inner)
      let selection = window.getSelection()
      selection?.removeAllRanges()
      selection?.addRange(range)
    }));

    menu.addItem((item) => item
    .setTitle("Удалить")
    .setIcon("trash")
    .setSection("danger")
    .setWarning(true)
    .onClick(async () => {
      await plugin.app.fileManager.trashFile(file);
      renderExplorer(viewType, container, plugin);
    }));


    plugin.app.workspace.trigger("file-menu", menu, file, "file-explorer");
    menu.showAtMouseEvent(e)
  }
}