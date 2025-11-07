chrome.runtime.onMessage.addListener(async (message, sender, sendResponse) => {
  if (message.action === "startScraping") {
    const { profiles } = message;

    for (let url of profiles) {
      console.log("Opening:", url);

      // 1️ Open LinkedIn profile tab (active so it loads faster)
      let tab = await chrome.tabs.create({ url, active: true });

      // 2️ Wait dynamically until page content (name element) appears
      let loaded = false;
      for (let i = 0; i < 12; i++) {
        try {
          let [check] = await chrome.scripting.executeScript({
            target: { tabId: tab.id },
            func: () => !!document.querySelector(".text-heading-xlarge, .pv-text-details__left-panel h1")
          });
          if (check?.result) {
            loaded = true;
            console.log("Page loaded:", url);
            break;
          }
        } catch (err) {
          console.log("Waiting for page to load...");
        }
        await new Promise(r => setTimeout(r, 1000)); // check every 1s
      }

      if (!loaded) console.warn("Timeout: Page might not be fully loaded yet.");

      // 3️ Extract data from the page
      let [result] = await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: scrapeLinkedInProfile
      });

      let data = result?.result || {};
      console.log("Extracted data:", data);

      // 4️ Send data to backend API
      try {
        await fetch("http://localhost:4000/api/profiles", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data)
        });
        console.log("✅ Data sent for:", data.name);
      } catch (err) {
        console.error("❌ Failed to send data:", err);
      }

      // 5️ Close tab and wait a bit before next one
      await chrome.tabs.remove(tab.id);
      await new Promise(r => setTimeout(r, 2000));
    }

    sendResponse({ done: true });
  }
});

// 6️ Function runs inside each LinkedIn profile tab
function scrapeLinkedInProfile() {
  const getText = (sel) => document.querySelector(sel)?.innerText?.trim() || "";

  return {
    url: location.href,
    name: getText(".pv-text-details__left-panel h1") || getText(".text-heading-xlarge"),
    location: getText(".pv-text-details__left-panel div.text-body-small.inline") || getText(".text-body-small.inline"),
    about: getText(".pv-about__summary-text") || getText(".display-flex.ph5.pv3 span"),
    bio: getText(".pv-top-card--list li") || getText(".text-body-medium.break-words"),
    followerCount: getText(".pv-recent-activity-section__follower-count"),
    connectionCount: getText(".t-bold span.t-black"),
    bioLine: getText(".text-body-medium.break-words") || ""
  };
}
