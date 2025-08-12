const API_URL = "http://localhost:8000/news";
const SEARCH_API = "http://localhost:8000/news/search";

const welcomeSection = document.getElementById("welcome-section");
const newsSection = document.getElementById("news-section");
const darkModeToggle = document.getElementById("dark-mode-toggle");

// ---- DARK MODE INIT ----
const savedTheme = localStorage.getItem("theme");
if (savedTheme === "dark") {
  document.body.classList.add("dark");
  if (darkModeToggle) darkModeToggle.textContent = "☀️ Light Mode";
}

if (darkModeToggle) {
  darkModeToggle.onclick = () => {
    const isDark = document.body.classList.toggle("dark");
    darkModeToggle.textContent = isDark ? "☀️ Light Mode" : "🌙 Dark Mode";
    localStorage.setItem("theme", isDark ? "dark" : "light");
  };
}

// ---- SHIMMER PLACEHOLDERS ----
function showLoadingPlaceholders() {
  const container = document.getElementById("news-container");
  container.innerHTML = "";
  for (let i = 0; i < 5; i++) {
    const shimmerCard = document.createElement("div");
    shimmerCard.className = "news-card loading";
    container.appendChild(shimmerCard);
  }
}

// ---- RENDER ARTICLES ----
function renderArticles(articles) {
  const container = document.getElementById("news-container");
  container.innerHTML = "";

  articles.forEach(item => {
    const urlEncoded = encodeURIComponent(item.url);
    const titleEncoded = encodeURIComponent(item.title);

    const card = document.createElement("div");
    card.className = "news-card";
    card.innerHTML = `
      ${item.urlToImage 
        ? `<img src="${item.urlToImage}" alt="News Image" class="news-image" loading="lazy">`
        : `<div class="news-image" style="display:flex;align-items:center;justify-content:center;color:#bdb6d1;font-size:3.2em;">📰</div>`}
      <div class="news-content">
        <div class="news-title">
          <a href="${item.url}" class="news-link" target="_blank" rel="noopener">${item.title}</a>
        </div>
        <div>${item.description || ""}</div>
        <div class="news-meta">
          <span>${item.source}</span> · 
          <span>${new Date(item.publishedAt).toLocaleString()}</span>
        </div>
        <div class="news-actions">
          <button class="share-toggle-btn">🔗 Share</button>
          <div class="share-popup" style="display:none;">
            <a href="https://wa.me/?text=${titleEncoded}%20${urlEncoded}" target="_blank">WhatsApp</a>
            <a href="https://www.facebook.com/sharer/sharer.php?u=${urlEncoded}" target="_blank">Facebook</a>
            <a href="https://twitter.com/intent/tweet?text=${titleEncoded}&url=${urlEncoded}" target="_blank">X</a>
            <a href="#" class="copy-link">Copy Link</a>
          </div>
        </div>
      </div>
    `;
    container.appendChild(card);
  });

  // Share popup toggle
  document.querySelectorAll(".share-toggle-btn").forEach(btn => {
    btn.addEventListener("click", (e) => {
      const popup = btn.nextElementSibling;
      popup.style.display = popup.style.display === "none" ? "flex" : "none";
      e.stopPropagation();
    });
  });

  // Hide share popups when clicking outside
  document.body.addEventListener("click", () => {
    document.querySelectorAll(".share-popup").forEach(popup => {
      popup.style.display = "none";
    });
  });

  // Copy link event
  document.querySelectorAll(".copy-link").forEach(link => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      const articleUrl = link.closest(".news-card").querySelector(".news-link").href;
      navigator.clipboard.writeText(articleUrl).then(() => {
        alert("Article link copied to clipboard!");
      });
    });
  });
}

// ---- FETCH NEWS ----
async function fetchNews() {
  showLoadingPlaceholders();
  try {
    const res = await fetch(API_URL);
    const articles = await res.json();
    if (!articles.length) {
      document.getElementById("news-container").innerHTML =
        "<div class='news-card'>No AI tools news found.</div>";
      return;
    }
    renderArticles(articles);
  } catch (err) {
    document.getElementById("news-container").innerHTML =
      `<div class='news-card'>Error loading news: ${err.message}</div>`;
  }
}

// ---- FETCH SEARCH ----
async function fetchNewsWithQuery(query) {
  showLoadingPlaceholders();
  try {
    const res = await fetch(`${SEARCH_API}?q=${encodeURIComponent(query)}`);
    const articles = await res.json();
    if (!articles.length) {
      document.getElementById("news-container").innerHTML =
        "<div class='news-card'>No results found for your query.</div>";
      return;
    }
    renderArticles(articles);
  } catch (err) {
    document.getElementById("news-container").innerHTML =
      `<div class='news-card'>Error fetching search results: ${err.message}</div>`;
  }
}

// ---- SEARCH EVENTS ----
document.getElementById("send-btn").onclick = () => {
  const query = document.getElementById("query-input").value.trim();
  if (query.length > 1) {
    fetchNewsWithQuery(query);
  }
};

document.getElementById("query-input").addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    document.getElementById("send-btn").click();
  }
});

// ---- REFRESH ----
document.getElementById("refresh-btn").onclick = fetchNews;

// ---- WELCOME BUTTON ----
document.getElementById("view-news-btn").onclick = () => {
  welcomeSection.style.display = "none";
  newsSection.style.display = "";
  fetchNews();
};

// ---- SCROLL AUTO-SHOW ----
window.addEventListener("scroll", () => {
  if (welcomeSection.style.display !== "none" && window.scrollY > 100) {
    welcomeSection.style.display = "none";
    newsSection.style.display = "";
    fetchNews();
  }
});

// ---- BACK TO TOP BUTTON ----
const backToTopBtn = document.getElementById("back-to-top");

window.addEventListener("scroll", () => {
  if (window.scrollY > 300) {
    backToTopBtn.style.display = "block";
  } else {
    backToTopBtn.style.display = "none";
  }
});

backToTopBtn.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
});
