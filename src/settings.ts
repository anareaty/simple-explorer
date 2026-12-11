import { App, PluginSettingTab, Setting } from 'obsidian';
import SimpleExplorer from "./main";


export interface SimpleExplorerSettings {
    selectedTags: string[];
    sort: string;
    sortDir: string;
    sortingProp: string;
    selectedFolder: string;
    selectedProp: string;
    selectedPropValue: any;
}

export const SE_DEFAULT_SETTINGS: SimpleExplorerSettings = {
    selectedTags: [],
    sort: "name",
    sortDir: "asc",
    sortingProp: "sort",
    selectedFolder: "/",
    selectedProp: "",
    selectedPropValue: ""
}


export class SimpleExplorerSettingTab extends PluginSettingTab {
	plugin: SimpleExplorer;

	constructor(app: App, plugin: SimpleExplorer) {
		super(app, plugin);
		this.plugin = plugin;
	}

	display(): void {
		const {containerEl} = this;
		containerEl.empty();
        new Setting(containerEl)
        .setName("Сортировочное свойство")
        .addText((text) => text
        .setValue(this.plugin.settings.sortingProp)
        .onChange(async (value) => {
            this.plugin.settings.sortingProp = value;
            await this.plugin.saveSettings();
        }));
	}
}


