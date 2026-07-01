chrome.runtime.onInstalled.addListener(()=>{
  chrome.storage.sync.get(["ollamaModel"],(result)=>{
    if(!result.ollamaModel){
       chrome.tabs.create({url:"options.html"});
    }
  })
})