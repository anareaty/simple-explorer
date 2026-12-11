import SimpleExplorer from "src/main";
import { PropExplorerView, VIEW_TYPE_PROP_EXPLORER } from "src/views/propertyView";
import { TagExplorerView, VIEW_TYPE_TAG_EXPLORER } from "src/views/tagView";


export const updateSelectedFile = (plugin: SimpleExplorer) => {
    let activeFile = plugin.app.workspace.getActiveFile()
    if (!activeFile) return


    let tagLeaves = plugin.app.workspace.getLeavesOfType(VIEW_TYPE_TAG_EXPLORER);
    let tagLeaf = tagLeaves[0];
    if (tagLeaf) {
      let view = tagLeaf.view;
      if (view instanceof TagExplorerView) {
        let container = view.contentEl;
        let activeItems = container.querySelectorAll(".tree-item-self.is-active")

        for (let item of activeItems) {
            item.classList.remove("is-active")
        }

        let activeItem = container.querySelector(".tree-item-self[data-path='" + activeFile.path + "']")
        activeItem?.classList.add("is-active")
      }
    }
    let propLeaves = plugin.app.workspace.getLeavesOfType(VIEW_TYPE_PROP_EXPLORER);
    let propLeaf = propLeaves[0];
    if (propLeaf) {
      let view = propLeaf.view;
      if (view instanceof PropExplorerView) {
        let container = view.contentEl;
        let activeItems = container.querySelectorAll(".tree-item-self.is-active")

        for (let item of activeItems) {
            item.classList.remove("is-active")
        }

        let activeItem = container.querySelector(".tree-item-self[data-path='" + activeFile.path + "']")
        activeItem?.classList.add("is-active")
      }
    }
}