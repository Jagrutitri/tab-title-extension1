// ---- SCRAPING PROFILE DATA ----
function scrapeProfileData() {
  const name = document.querySelector(".text-heading-xlarge")?.innerText?.trim() || "";
  const bioLine = document.querySelector(".text-body-medium.break-words")?.innerText?.trim() || "";
  const about = document.querySelector("#about")?.innerText?.trim() || "";
  const location = document.querySelector(".text-body-small.inline")?.innerText?.trim() || "";
  const followerCount = document.querySelector('a[href*="followers"] span')?.innerText?.trim() || "";
  const connectionCount = document.querySelector('a[href*="connections"] span')?.innerText?.trim() || "";

  const data = {
    name,
    bioLine,
    about,
    location,
    followerCount,
    connectionCount,
    url: window.location.href
  };

  console.log("📦 Scraped:", data);

  fetch("http://localhost:4000/api/profiles", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data)
  }).then(() => console.log("✅ Profile data sent to backend"));
}

// Run scraping only on profile pages
if (window.location.href.includes("linkedin.com/in/")) {
  setTimeout(scrapeProfileData, 5000);
}

// ---- AUTO LIKE + COMMENT ON FEED ----
window.addEventListener("message", async (event) => {
  if (event.data.type !== "AUTO_REACT") return;

  const { likeCount, commentCount } = event.data;
  console.log(`🤖 Auto reacting on ${likeCount} posts and commenting on ${commentCount} posts`);

  const posts = document.querySelectorAll("div.feed-shared-update-v2, div.occludable-update");
  let likesDone = 0,
    commentsDone = 0;

  for (let post of posts) {
    // Like posts
    if (likesDone < likeCount) {
      const likeBtn = post.querySelector('button[aria-label*="Like"], button[aria-label*="React"]');
      if (likeBtn) {
        likeBtn.click();
        likesDone++;
        console.log(`👍 Liked post ${likesDone}`);
        await new Promise((r) => setTimeout(r, 2000));
      }
    }

    // Comment posts
    if (commentsDone < commentCount) {
      const commentBtn = post.querySelector('button[aria-label*="Comment"]');
      if (commentBtn) {
        commentBtn.click();
        await new Promise((r) => setTimeout(r, 1500));

        const input = post.querySelector('div.comments-comment-box__editor');
        if (input) {
          input.textContent = "CFBR 🙌";
          input.dispatchEvent(new Event("input", { bubbles: true }));

          const submitBtn = post.querySelector('button.comment-button');
          if (submitBtn) {
            submitBtn.click();
            commentsDone++;
            console.log(`💬 Commented post ${commentsDone}`);
            await new Promise((r) => setTimeout(r, 2000));
          }
        }
      }
    }

    if (likesDone >= likeCount && commentsDone >= commentCount) break;
  }

  console.log("✅ Auto react completed!");
});
