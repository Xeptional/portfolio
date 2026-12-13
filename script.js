//preloader 
window.addEventListener("DOMContentLoaded", () => {
  let counter = this.document.getElementById("counter");
  let preloader = this.document.getElementById("preloader");
  let content = document.getElementById("content");
  let barsContainer = this.document.querySelector(".bars-container");

  let count = 0;
  let startTime = this.performance.now();
  let duration = 3000; // Reduced to 3 seconds for better UX

  //create 100 bars dynamically
  for(let i = 0; i < 100; i++) {
    let bar = this.document.createElement("div");
    bar.classList.add("bar");
    barsContainer.appendChild(bar);
  }
  let bars = this.document.querySelectorAll(".bar")

  //function to update counter and bar animation
  function updateLoader(timestamp) {
    let elapsed = timestamp - startTime;
    count = Math.min(Math.floor((elapsed / duration) * 100), 100);

    counter.innerText = count + "%";

    for(let i = 0; i < count; i++) {
      bars[i].style.opacity = "1";
    }

    if(count === 100) {
      barsContainer.classList.add("green-bars");
    }

    if(count < 100) {
      requestAnimationFrame(updateLoader);
    } else {
      //wait 2 extra second after counter gets to 100%
      setTimeout(() => {
        preloader.classList.add("hidden");
        content.classList.add("loaded");
      }, 2000);
    }
  }

  //ensure that the loader lasts at least 10 seconds
  setTimeout(() => {
    if(count >= 100) {
      preloader.classList.add("hidden");
      content.classList.add("loaded");
    }
  }, duration + 2000);

  this.requestAnimationFrame(updateLoader);
})


//the hamburger and mobile nav
const hamburger = document.getElementById("hamburger");
const navbar = document.getElementById("navbar");
const menuItem = document.querySelectorAll(".menuItem");
// const social = document.getElementById("social");

function setMenuOpen(isOpen) {
  navbar.classList.toggle("active", isOpen);
  hamburger.setAttribute("aria-expanded", String(isOpen));
  hamburger.innerHTML = isOpen
    ? '<i class="fa-solid fa-times"></i>'
    : '<i class="fa-solid fa-bars"></i>';
}

hamburger.addEventListener("click", (event) => {
  event.stopPropagation(); // stops the document click event from closing the nav menu before it even appears
  setMenuOpen(!navbar.classList.contains("active"));
});

document.addEventListener("click", (event) => {
  if (!navbar.contains(event.target) && !hamburger.contains(event.target)) {
    setMenuOpen(false);
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && navbar.classList.contains("active")) {
    setMenuOpen(false);
    hamburger.focus();
  }
});

//close navbar when a menu item is clicked
menuItem.forEach((item) => {
  item.addEventListener("click", () => {
    setMenuOpen(false);
  });
});

//populating the projects and articles sections
const projects = document.getElementById("projects");
const articles = document.getElementById("articles");
const FALLBACK_IMAGE = "coding.svg";
// Hashnode retired free GraphQL API access (gql.hashnode.com now requires a Pro plan),
// so live articles are fetched automatically from the publication's RSS feed.
const HASHNODE_RSS_URL = "https://exceptional-ly.hashnode.dev/rss.xml";
const RSS2JSON_ENDPOINT = `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(HASHNODE_RSS_URL)}`;
const MICROLINK_ENDPOINT = "https://api.microlink.io/?url=";

function isValidHttpUrl(value) {
  if (typeof value !== "string" || !value.trim()) return false;
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

function createFallbackImage(src, alt) {
  const img = document.createElement("img");
  img.src = src || FALLBACK_IMAGE;
  img.alt = alt;
  img.loading = "lazy";
  img.addEventListener("error", () => {
    if (!img.dataset.fallbackApplied) {
      img.dataset.fallbackApplied = "true";
      img.src = FALLBACK_IMAGE;
    }
  });
  return img;
}

function createProjectMedia(images, projectName) {
  const imageList = Array.isArray(images) && images.length > 0 ? images : [FALLBACK_IMAGE];
  let currentIndex = 0;

  const media = document.createElement("div");
  media.className = "project-media";

  const img = createFallbackImage(imageList[0], `${projectName} preview`);
  media.appendChild(img);

  const controls = document.createElement("div");
  controls.className = "project-gallery-controls";

  const prevBtn = document.createElement("button");
  prevBtn.type = "button";
  prevBtn.className = "gallery-btn";
  prevBtn.setAttribute("aria-label", `Previous image for ${projectName}`);
  prevBtn.innerHTML = '<i class="fa-solid fa-chevron-left" aria-hidden="true"></i>';

  const counter = document.createElement("span");
  counter.className = "gallery-counter";
  counter.textContent = `1 / ${imageList.length}`;

  const nextBtn = document.createElement("button");
  nextBtn.type = "button";
  nextBtn.className = "gallery-btn";
  nextBtn.setAttribute("aria-label", `Next image for ${projectName}`);
  nextBtn.innerHTML = '<i class="fa-solid fa-chevron-right" aria-hidden="true"></i>';

  if (imageList.length <= 1) {
    prevBtn.disabled = true;
    nextBtn.disabled = true;
  } else {
    const updateImage = (step) => {
      currentIndex = (currentIndex + step + imageList.length) % imageList.length;
      delete img.dataset.fallbackApplied;
      img.src = imageList[currentIndex];
      img.alt = `${projectName} preview ${currentIndex + 1} of ${imageList.length}`;
      counter.textContent = `${currentIndex + 1} / ${imageList.length}`;
    };

    prevBtn.addEventListener("click", () => updateImage(-1));
    nextBtn.addEventListener("click", () => updateImage(1));
  }

  controls.append(prevBtn, counter, nextBtn);
  media.appendChild(controls);

  return media;
}

function createActionLink(url, label, iconClass, variantClass) {
  const linkEl = document.createElement("a");
  linkEl.className = `project-link ${variantClass}`;
  linkEl.href = url;
  linkEl.target = "_blank";
  linkEl.rel = "noopener noreferrer";
  linkEl.innerHTML = `<i class="${iconClass}" aria-hidden="true"></i> `;
  linkEl.appendChild(document.createTextNode(label));
  return linkEl;
}

function showSectionStatus(container, message) {
  container.innerHTML = "";
  const status = document.createElement("p");
  status.className = "section-status";
  status.textContent = message;
  container.appendChild(status);
}

function stripHtml(value) {
  if (typeof value !== "string" || !value.trim()) return "";
  const doc = new DOMParser().parseFromString(value, "text/html");
  return (doc.body.textContent || "").replace(/\s+/g, " ").trim();
}

async function fetchJson(url) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }
  return response.json();
}

async function loadProjects() {
  if (!projects) return;
  try {
    const data = await fetchJson("projects-data.json");
    const items = Array.isArray(data.projects) ? data.projects : [];
    if (!items.length) {
      showSectionStatus(projects, "No projects to display yet.");
      return;
    }
    projectList(items);
  } catch (err) {
    console.error("Error loading projects:", err);
    showSectionStatus(projects, "Unable to load projects right now.");
  }
}

async function resolveArticleCoverImage(articleUrl, imgEl) {
  if (!isValidHttpUrl(articleUrl)) return;
  try {
    const result = await fetchJson(`${MICROLINK_ENDPOINT}${encodeURIComponent(articleUrl)}`);
    const coverUrl = result?.data?.image?.url;
    if (isValidHttpUrl(coverUrl)) {
      delete imgEl.dataset.fallbackApplied;
      imgEl.src = coverUrl;
    }
  } catch {
    // Keep the initial feed/fallback image if metadata lookup fails.
  }
}

async function loadHashnodeArticles() {
  if (!articles) return;
  try {
    const data = await fetchJson(RSS2JSON_ENDPOINT);
    if (data.status !== "ok") {
      throw new Error(data.message || "RSS feed request failed");
    }

    const rawItems = Array.isArray(data.items) ? data.items : [];
    if (!rawItems.length) {
      showSectionStatus(articles, "No articles to display yet.");
      return;
    }

    const feedLogo = isValidHttpUrl(data.feed?.image) ? data.feed.image : FALLBACK_IMAGE;
    const mapped = rawItems.map((item) => {
      const directImage = isValidHttpUrl(item.thumbnail)
        ? item.thumbnail
        : isValidHttpUrl(item.enclosure?.link)
          ? item.enclosure.link
          : "";

      return {
        title: item.title || "Untitled Article",
        author: item.author || "",
        summary: stripHtml(item.description || ""),
        image: directImage || feedLogo,
        needsCoverLookup: !directImage,
        url: item.link || "",
      };
    });

    articleList(mapped);
  } catch (err) {
    console.error("Error loading articles:", err);
    showSectionStatus(articles, "Unable to load articles right now.");
  }
}

loadProjects();
loadHashnodeArticles();

function projectList(data) {
  projects.innerHTML = "";

  data.forEach((project) => {
    const {
      images = [],
      name = "Untitled Project",
      technologies = [],
      description = "",
      link = "",
      github = "",
    } = project;

    const card = document.createElement("article");
    card.className = "project";

    card.appendChild(createProjectMedia(images, name));

    const body = document.createElement("div");
    body.className = "project-body";

    const header = document.createElement("div");
    header.className = "project-info";

    const title = document.createElement("h3");
    title.textContent = name;
    header.appendChild(title);

    if (isValidHttpUrl(link)) {
      const statusBadge = document.createElement("span");
      statusBadge.className = "project-badge";
      statusBadge.textContent = "Live";
      header.appendChild(statusBadge);
    }

    const desc = document.createElement("p");
    desc.className = "project-description";
    desc.textContent = description;

    body.append(header, desc);

    if (Array.isArray(technologies) && technologies.length > 0) {
      const techList = document.createElement("ul");
      techList.className = "project-tech";
      techList.setAttribute("aria-label", `${name} technologies`);

      technologies.forEach((tech) => {
        const item = document.createElement("li");
        item.textContent = tech;
        techList.appendChild(item);
      });

      body.appendChild(techList);
    }

    const actions = document.createElement("div");
    actions.className = "project-links";

    if (isValidHttpUrl(link)) {
      actions.appendChild(
        createActionLink(link, "Live Demo", "fa-solid fa-arrow-up-right-from-square", "project-link--primary")
      );
    }

    if (isValidHttpUrl(github)) {
      actions.appendChild(
        createActionLink(github, "Source Code", "fa-brands fa-github", "project-link--secondary")
      );
    }

    if (actions.children.length > 0) {
      body.appendChild(actions);
    }

    card.appendChild(body);
    projects.appendChild(card);
  });
}

function articleList(data) {
  articles.innerHTML = "";

  data.forEach((article) => {
    const {
      image = "",
      title = "Untitled Article",
      author = "",
      summary = "",
      url = "",
      needsCoverLookup = false,
    } = article;

    const card = document.createElement("article");
    card.className = "article";

    const media = document.createElement("div");
    media.className = "article-media";
    const imgEl = createFallbackImage(image, `${title} cover image`);
    media.appendChild(imgEl);
    card.appendChild(media);

    if (needsCoverLookup && isValidHttpUrl(url)) {
      resolveArticleCoverImage(url, imgEl);
    }

    const body = document.createElement("div");
    body.className = "article-body";

    const heading = document.createElement("h3");
    heading.className = "article-title";
    heading.textContent = title;
    body.appendChild(heading);

    if (author) {
      const authorEl = document.createElement("p");
      authorEl.className = "article-author";
      authorEl.innerHTML = '<i class="fa-solid fa-pen-nib" aria-hidden="true"></i> ';
      authorEl.appendChild(document.createTextNode(author));
      body.appendChild(authorEl);
    }

    const summaryEl = document.createElement("p");
    summaryEl.className = "article-summary";
    summaryEl.textContent = summary;
    body.appendChild(summaryEl);

    if (isValidHttpUrl(url)) {
      const actions = document.createElement("div");
      actions.className = "article-links";
      actions.appendChild(
        createActionLink(url, "Read More", "fa-solid fa-arrow-up-right-from-square", "project-link--primary")
      );
      body.appendChild(actions);
    }

    card.appendChild(body);
    articles.appendChild(card);
  });
}

//typewriter effect
var i = 0;
//var A = 0;
var tag = document.getElementById("quote");
var html = document.getElementById("quote").innerHTML;
var attr = tag.setAttribute("data", html);
var txt = tag.getAttribute("data");
var speed = 170;

function typewriter() {
  if (i <= txt.length) {
    document.getElementById("quote").innerHTML = txt.slice(0, i + 1);
    i++;
    setTimeout(typewriter, speed);
  }

  // console.log(document.getElementById("text").innerHTML);
}

typewriter();

// Dynamic copyright year
const copyrightYear = document.getElementById("copyright-year");
if (copyrightYear) {
  copyrightYear.textContent = new Date().getFullYear();
}