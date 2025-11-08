document.addEventListener("DOMContentLoaded", () => {
  const scrapeBtn = document.getElementById("scrapeBtn");
  const status = document.getElementById("status");
  const likeInput = document.getElementById("likeCount");
  const commentInput = document.getElementById("commentCount");
  const autoReactBtn = document.getElementById("autoReactBtn");
  const autoStatus = document.getElementById("autoStatus");

  // Enable autoReactBtn only when both inputs have values
  const checkInputs = () => {
    autoReactBtn.disabled = !(likeInput.value && commentInput.value);
  };
  likeInput.addEventListener("input", checkInputs);
  commentInput.addEventListener("input", checkInputs);

  // ---- SCRAPING CODE ----
  scrapeBtn.addEventListener("click", async () => {
    status.textContent = "Opening LinkedIn profiles...";
    const linkedinProfiles = [
      "https://www.linkedin.com/in/shobhit-nirwan-450789191/",
      "https://www.linkedin.com/in/anshu2701/",
      "https://www.linkedin.com/in/atul3/"
    ];

    chrome.runtime.sendMessage(
      { action: "startScraping", profiles: linkedinProfiles },
      (response) => {
        if (chrome.runtime.lastError) {
          status.textContent = "❌ Error starting scrape.";
          return;
        }
        status.textContent = response?.done
          ? "✅ Scraping completed successfully!"
          : "✅ Scraping started...";
      }
    );
  });

  // ---- AUTO LIKE + COMMENT ----
  autoReactBtn.addEventListener("click", () => {
    const likeCount = parseInt(likeInput.value, 10);
    const commentCount = parseInt(commentInput.value, 10);
    autoStatus.textContent = "⏳ Running Auto Like + Comment...";

    chrome.runtime.sendMessage(
      { action: "autoReact", likeCount, commentCount },
      (response) => {
        if (response?.done) {
          autoStatus.textContent = "✅ Auto reactions started!";
        } else {
          autoStatus.textContent = "⚙️ Processing...";
        }
      }
    );
  });
});
