chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  // --- SCRAPING PROFILES ---
  if (message.action === "startScraping") {
    const { profiles } = message;
    for (const url of profiles) {
      chrome.tabs.create({ url, active: false });
    }
    sendResponse({ done: true });
    return true; // ✅ keeps message channel open safely
  }

  // --- AUTO LIKE + COMMENT ---
  if (message.action === "autoReact") {
    chrome.tabs.create({ url: "https://www.linkedin.com/feed/", active: true }, (tab) => {
      setTimeout(() => {
        chrome.scripting.executeScript({
          target: { tabId: tab.id },
          func: (likeCount, commentCount) => {
            window.postMessage({ type: "AUTO_REACT", likeCount, commentCount }, "*");
          },
          args: [message.likeCount, message.commentCount]
        });
      }, 4000);

      // Respond only after execution starts
      sendResponse({ done: true });
    });

    return true; // ✅ prevents message port closing warning
  }

  return false; // default
});
