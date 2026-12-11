import SimpleExplorer from "src/main"


export const getMatchingFiles = (plugin: SimpleExplorer, selectedTags: string[]) => {

  //if (selectedTags.length == 0) return []

  let files = plugin.app.vault.getMarkdownFiles()

  let matchingFiles = []

  for (let file of files) {

    let selectedFolder = plugin.settings.selectedFolder
    if (selectedFolder == "/") selectedFolder = ""
    if (!file.path.startsWith(selectedFolder)) continue

    let cache = plugin.app.metadataCache.getFileCache(file)
    if (!cache) continue

    if (selectedTags.length == 0) {
      matchingFiles.push({file, cache})
    } else {
      let tags = cache.tags 
      let fmTags = cache.frontmatter?.tags


      if (!tags && !fmTags && selectedTags[0] == "#БЕЗ ТЭГОВ") {
        matchingFiles.push({file, cache})
      } else {
        let matches = false
        let allFileTags = []

        if (tags) {
          for (let t of tags) {
            allFileTags.push(t.tag)
          }
        }

        if (fmTags) {
          allFileTags = allFileTags.concat(fmTags)
        }

        if (allFileTags.length > 0) {
          matches = true
          for (let tag of selectedTags) {
            if (!allFileTags.find(t => t.replace("#", "") == tag.replace("#", ""))) {
              matches = false
              break
            }
          }
        }

        if (matches) {
          matchingFiles.push({file, cache})
        }
      }
    }
    
    
  }

  return matchingFiles
}










export const getMatchingPropFiles = (plugin: SimpleExplorer, selectedProp: string, selectedPropType: string, selectedPropValue: any) => {

  let files = plugin.app.vault.getMarkdownFiles()

  let matchingFiles = []

  for (let file of files) {

    let selectedFolder = plugin.settings.selectedFolder
    if (selectedFolder == "/") selectedFolder = ""
    if (!file.path.startsWith(selectedFolder)) continue

    let cache = plugin.app.metadataCache.getFileCache(file)
    if (!cache) continue

    if (!selectedProp) {
      matchingFiles.push({file, cache})
    } else {

      let values = cache.frontmatter?.[selectedProp]
      let matches = false





      if (selectedPropType == "text") {
        if (!selectedPropValue || 
          values == selectedPropValue || 
          (selectedPropValue == "НЕТ СВОЙСТВА" && values === undefined) ||
          (selectedPropValue == "ПУСТОЕ ЗНАЧЕНИЕ" && values === null)
          ) {
          matches = true
        }
      }




      if (selectedPropType == "multitext" || selectedPropType == "tags" || selectedPropType == "aliases") {
        if (selectedPropValue.length == 0) {
          matches = true
        } else if (values && values.length > 0) {
          if (!Array.isArray(values))
            values = [values];
          matches = true;
          for (let val of selectedPropValue) {
            if (!values.find((v: string) => v == val)) {
              matches = false;
              break;
            }
          }
        } else if (selectedPropValue[0] == "НЕТ СВОЙСТВА" && values === undefined) {
          matches = true;
        } else if (selectedPropValue[0] == "ПУСТОЕ ЗНАЧЕНИЕ" && values === null) {
          matches = true;
        }
      }


      if (selectedPropType == "checkbox") {

        if (selectedPropValue === "") {
          matches = true
        } else if (selectedPropValue == "true" && values === true) {
          matches = true
        } else if (selectedPropValue == "false" && values === false) {
          matches = true
        } else if (selectedPropValue == "null" && values === null) {
          matches = true
        } else if (selectedPropValue == "undefined" && values === undefined) {
          matches = true
        } else if (selectedPropValue == "not true" && values !== true) {
          matches = true
        } else if (selectedPropValue == "true or false" && (values === true || values === false)) {
          matches = true
        } else if (selectedPropValue == "true or false or null" && values !== undefined) {
          matches = true
        }
      }






      if (matches) {
        matchingFiles.push({file, cache})
      }
      
    }

    
  }


  

  return matchingFiles
}





