(async function scrapeLinkedInProfile() {
  console.log("🔍 Starting LinkedIn scraper...");

  // Wait helper
  const wait = (ms) => new Promise((res) => setTimeout(res, ms));

  // Extract visible text from selector
  const getText = (selector) => {
    const el = document.querySelector(selector);
    return el ? el.innerText.trim() : "";
  };

  // Function to try scraping with retries
  async function tryScrape(retries = 5) {
    for (let attempt = 1; attempt <= retries; attempt++) {
      console.log(`⏳ Scrape attempt ${attempt}/${retries}`);
      const name =
        getText("h1.text-heading-xlarge") ||
        getText(".pv-text-details__left-panel h1") ||
        getText(".text-heading-xlarge") ||
        getText(".org-top-card-summary__title");

      const location =
        getText(".pv-text-details__left-panel .text-body-small.inline") ||
        getText(".text-body-small.inline") ||
        getText(".org-top-card-summary__headquarter");

      const about =
        getText("#about ~ div .display-flex.ph5.pv3 span.visually-hidden") ||
        getText(".pv-about__summary-text") ||
        getText("section.artdeco-card span.visually-hidden");

      const bio =
        getText(".pv-text-details__left-panel .text-body-medium.break-words") ||
        getText(".text-body-medium.break-words") ||
        getText(".org-top-card-summary__tagline");

      const bioLine =
        getText(".pv-top-card .text-body-medium.break-words") ||
        getText(".text-body-medium.break-words");

      // Try to detect follower & connection counts using text patterns
      const allText = Array.from(document.querySelectorAll("li, span, a"))
        .map((el) => el.innerText)
        .filter(Boolean)
        .join(" | ");

      const followerMatch = allText.match(/([\d,]+)\s+followers/i);
      const connectionMatch = allText.match(/([\d,]+)\s+connections/i);

      const followerCount = followerMatch ? followerMatch[1] : "";
      const connectionCount = connectionMatch ? connectionMatch[1] : "";

      const profileData = {
        name,
        location,
        about,
        bio,
        bioLine,
        followerCount,
        connectionCount,
        url: window.location.href
      };

      // If we have a valid name or bio, we assume page loaded enough
      if (name || bio) {
        console.log("✅ Scraped data:", profileData);
        return profileData;
      }

      console.warn("⚠️ Missing name/bio — retrying...");
      await wait(2000);
    }

    console.error("❌ Failed to scrape profile after retries");
    return {
      name: "",
      location: "",
      about: "",
      bio: "",
      bioLine: "",
      followerCount: "",
      connectionCount: "",
      url: window.location.href
    };
  }

  if (window.location.href.includes("linkedin.com/in/")) {
    const data = await tryScrape();
    try {
      const res = await fetch("http://localhost:4000/api/profiles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
      });
      console.log("📤 Sent to API:", res.status);
    } catch (err) {
      console.error("❌ Error sending data to backend:", err);
    }
  } else {
    console.log("🚫 Not a LinkedIn profile page, skipping...");
  }
})();