// Simplified background - no executeScript calls
chrome.runtime.onInstalled.addListener(() => {
  console.log("[Claude Unshackle] Installed - V3 compliant");
});

// We don't need to inject spoof-engine.js from background
// because content.js already loads it via web_accessible_resources
console.log("[Claude Unshackle] Background service worker active");
