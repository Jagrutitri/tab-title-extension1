document.addEventListener("DOMContentLoaded", () => {
  const scrapeBtn = document.getElementById("scrapeBtn");
  const status = document.getElementById("status");

  // Confirm elements exist before adding listeners
  if (!scrapeBtn) {
    console.error("❌ scrapeBtn not found in popup.html");
    return;
  }

  scrapeBtn.addEventListener("click", async () => {
    status.textContent = "Opening LinkedIn profiles...";

    // You can replace these URLs with any real LinkedIn profile links
    const linkedinProfiles = [
      "https://www.linkedin.com/in/shobhit-nirwan-450789191/",
      "https://www.linkedin.com/in/anshu2701/",
      "https://www.linkedin.com/in/atul3/"
    ];

    // Send message to background.js to start scraping
    chrome.runtime.sendMessage(
      { action: "startScraping", profiles: linkedinProfiles },
      (response) => {
        if (chrome.runtime.lastError) {
          console.error("Runtime error:", chrome.runtime.lastError.message);
          status.textContent = "❌ Error starting scrape.";
          return;
        }

        if (response?.done) {
          status.textContent = "✅ Scraping completed successfully!";
        } else {
          status.textContent = "✅ Scraping started...";
        }
      }
    );
  });
});
