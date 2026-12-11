









// src/main.ts
var SimpleExplorer = class extends import_obsidian10.Plugin {
  async onload() {
    await this.loadSettings();
    this.registerView(
      VIEW_TYPE_TAG_EXPLORER,
      (leaf) => new TagExplorerView(leaf, this)
    );
    this.registerView(
      VIEW_TYPE_PROP_EXPLORER,
      (leaf) => new PropExplorerView(leaf, this)
    );
    this.addCommand({
      id: "activate-tag-explorer-view",
      name: "Open tag explorer",
      callback: () => {
        activateTagExplorerView(this);
      }
    });
    this.addCommand({
      id: "activate-prop-explorer-view",
      name: "Open properties explorer",
      callback: () => {
        activatePropExplorerView(this);
      }
    });
    this.registerEvent(this.app.metadataCache.on("changed", () => {
      this.updateExplorers();
    }));
    this.registerEvent(this.app.vault.on("delete", () => {
      this.updateExplorers();
    }));
    this.registerEvent(this.app.vault.on("rename", async (file, oldPath) => {
      await this.app.metadataCache.computeMetadataAsync(file)
      this.updateExplorers();
    }));
    this.addSettingTab(new SimpleExplorerSettingTab(this.app, this));
  }
  onunload() {
  }
  updateExplorers() {
    let tagLeaves = this.app.workspace.getLeavesOfType(VIEW_TYPE_TAG_EXPLORER);
    let tagLeaf = tagLeaves[0];
    if (tagLeaf) {
      let view = tagLeaf.view;
      if (view instanceof TagExplorerView) {
        let container = view.contentEl;
        renderTagExplorer(container, this);
      }
    }
    let propLeaves = this.app.workspace.getLeavesOfType(VIEW_TYPE_PROP_EXPLORER);
    let propLeaf = propLeaves[0];
    if (propLeaf) {
      let view = propLeaf.view;
      if (view instanceof PropExplorerView) {
        let container = view.contentEl;
        renderPropExplorer(container, this);
      }
    }
  }
  async loadSettings() {
    this.settings = Object.assign({}, SE_DEFAULT_SETTINGS, await this.loadData());
  }
  async saveSettings() {
    await this.saveData(this.settings);
  }
};
