const $ = (selector, parent = document) => parent.querySelector(selector);
const $$ = (selector, parent = document) => [...parent.querySelectorAll(selector)];

function escapeHTML(value = "") {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;",
        '"': "&quot;", "'": "&#039;"
    })[char]);
}

function showElement(element, display = "") {
    if (element) element.style.display = display;
}

function hideElement(element) {
    if (element) element.style.display = "none";
}

function pauseMainVideo() {
    const player = $("#videoPlayer");
    if (player) player.pause();
}

function setActiveNavigation(page) {
    $$(".nav-item, .nav-btn, [data-page]").forEach(button => {
        if (button.dataset.page === page) button.classList.add("active");
        else button.classList.remove("active");
    });
}

/* ------------------------- MAIN ELEMENTS ------------------------- */

const videoGrid = $("#videoGrid");
const pageTitle = $("#pageTitle");
const searchInput = $("#searchInput");
const searchForm = $("#searchForm");
const sidebar = $("#sidebar");
const mainContent = $("#mainContent");
const menuBtn = $("#menuBtn");
const themeBtn = $("#themeBtn");
const logoBtn = $("#logoBtn");
const categories = $("#categories");

const watchPage = $("#watchPage");
const shortsPage = $("#shortsPage");
const subscriptionsPage = $("#subscriptionsPage");
const libraryPage = $("#libraryPage");
const channelPage = $("#channelPage");
const playlistPage = $("#playlistPage");

const shortsFeed = $("#shortsFeed");
const subscriptionVideos = $("#subscriptionVideos");
const libraryTitle = $("#libraryTitle");
const libraryGrid = $("#libraryGrid");
const channelVideoGrid = $("#channelVideoGrid");

const videoPlayer = $("#videoPlayer");

/* ------------------------- VIDEO DATA ------------------------- */

const videos = [
    {
        id: 1,
        title: "Wonders of Science",
        channel: "The Z-Nerdz",
        views: "120K views",
        time: "2 days ago",
        category: "Technology",
        avatar: "C",
        thumbnail: "/images/Wonders of Science thumbnail.jpg",
        source: "/videos/Download (14).mp4",
        description: "Learn the basics of JavaScript, including variables, functions and events.",
        likes: 1200
    },

    {
        id: 2,
        title: "The cat is just doing his job",
        channel: "Laugh out loud",
        views: "850K views",
        time: "1 week ago",
        category: "Comedy",
        avatar: "N",
        thumbnail: "/images/Wicked cat.jpg",
        source: "/videos/Download (12).mp4",
        description: "Discover beautiful scenery and fascinating natural environments.",
        likes: 8500
    },

    {
        id: 3,
        title: "Finally reached the top but then...",
        channel: "Level Devil",
        views: "45K views",
        time: "3 hours ago",
        category: "Gaming",
        avatar: "G",
        thumbnail: "/images/level devil.jpg",
        source: "/videos/Download (11).mp4",
        description: "Whoever created this game ehn!",
        likes: 450
    },

    {
        id: 4,
        title: "How to become mentally untouchable",
        channel: "Dark Psychology",
        views: "300K views",
        time: "5 days ago",
        category: "Education",
        avatar: "T",
        thumbnail: "/images/dark psych.jpg",
        source: "/videos/Download (13).mp4",
        description: "Do this and you'll never be called weird again.",
        likes: 3000
    },
    {
        id: 5,
        title: "How hackers to login without a password.",
        channel: "Hackers blog",
        views: "100K views",
        time: "2 days ago",
        category: "Coding",
        avatar: "S",
        thumbnail: "/images/black hack.jpg",
        source: "/videos/Download (16).mp4",
        description: "For Hackers only don't overuse it.",
        likes: 364
    },
    {
        id: 6,
        title: "The Return of Sapa (Part 4)",
        channel: "Jude OC Universe",
        views: "900K views",
        time: "8 days ago",
        category: "Movies",
        avatar: "R",
        thumbnail: "/images/the age of sapa.jpg",
        source: "/videos/Download (15).mp4",
        description: "Even though the animosity between Batman and Superman continues, the return of Sapa in Thor's Universe calls for some quick intervention.",
        likes: 5623
    },
    {
        id: 7,
        title: "Presence like this!!!",
        channel: "Worshippers",
        views: "900K views",
        time: "8 days ago",
        category: "Music",
        avatar: "R",
        thumbnail: "/images/theophilu sunday.jpg",
        source: "/videos/Download (17).mp4",
        description: "God give me grace kaii.",
        likes: 3843
    },
    {
        id: 8,
        title: "We built a whole community.",
        channel: "Mr Beast",
        views: "900K views",
        time: "8 days ago",
        category: "Lifestyle",
        avatar: "R",
        thumbnail: "/images/mr beast.jpg",
        source: "/videos/Download (18).mp4",
        description: "This took us about a year but they sure are grateful.",
        likes: 7952
    }
];

let currentVideo = null;
let currentCategory = "All";
let currentSearch = "";
let uploadedVideoURLs = [];

/* ------------------------- IN-MEMORY USER DATA ------------------------- */

const likedVideos = new Set();
const dislikedVideos = new Set();
const savedVideos = new Set();
const subscribedChannels = new Set();
const likedShorts = new Set();

let watchHistory = [];
let playlists = [];
let currentPlaylist = null;
let notifications = [];

/* ------------------------- VIDEO CARD DISPLAY ------------------------- */

function displayVideos(videoList = videos) {
    if (!videoGrid) return;

    videoGrid.innerHTML = "";

    if (!videoList.length) {
        videoGrid.innerHTML = '<p class="coming-soon">No videos found.</p>';
        return;
    }

    videoList.forEach(video => {
        const card = document.createElement("article");
        card.className = "video-card";
        card.dataset.videoId = video.id;

        card.innerHTML = `
            <img src="${escapeHTML(video.thumbnail)}" alt="${escapeHTML(video.title)}">
            <div class="video-card-info">
                <div class="video-avatar">${escapeHTML(video.avatar || video.channel.charAt(0))}</div>
                <div>
                    <h3>${escapeHTML(video.title)}</h3>
                    <p>${escapeHTML(video.channel)}</p>
                    <p>${escapeHTML(video.views)} • ${escapeHTML(video.time)}</p>
                </div>
            </div>
        `;

        card.addEventListener("click", () => openVideo(video.id));
        videoGrid.appendChild(card);
    });
}

function getFilteredVideos() {
    return videos.filter(video => {
        const categoryMatch =
            currentCategory === "All" || video.category === currentCategory;
        const searchMatch =
            !currentSearch ||
            video.title.toLowerCase().includes(currentSearch.toLowerCase()) ||
            video.channel.toLowerCase().includes(currentSearch.toLowerCase()) ||
            video.description.toLowerCase().includes(currentSearch.toLowerCase());

        return categoryMatch && searchMatch;
    });
}

function refreshHomeVideos() {
    displayVideos(getFilteredVideos());
}

/* ------------------------- PAGE VISIBILITY ------------------------- */

function hideAllMainPages() {
    [
        watchPage, shortsPage, subscriptionsPage, libraryPage,
        channelPage, playlistPage
    ].forEach(hidePage);

    function hidePage(page) {
        if (page) page.classList.remove("show");
    }

    pauseMainVideo();
    $$(".shorts-feed video").forEach(video => video.pause());
}

function showHome() {
    hideAllMainPages();

    showElement(videoGrid, "");
    showElement(categories, "");
    showElement(pageTitle, "");

    currentCategory = "All";
    currentSearch = "";

    if (searchInput) searchInput.value = "";
    refreshHomeVideos();
    setActiveNavigation("home");

    if (pageTitle) pageTitle.textContent = "Home";
}

/* ------------------------- NAVIGATION ------------------------- */

function showPage(page) {
    hideAllMainPages();

    hideElement(videoGrid);
    hideElement(categories);
    hideElement(pageTitle);

    setActiveNavigation(page);

    switch (page) {
        case "home":
            showHome();
            break;

        case "shorts":
            displayShorts();
            break;

        case "subscriptions":
            displaySubscriptions();
            break;

        case "you":
            displayChannel();
            break;

        case "history":
            displayLibrary("History", watchHistory);
            break;

        case "watch-later":
            displayLibrary(
                "Watch Later",
                videos.filter(video => savedVideos.has(video.id))
            );
            break;

        case "liked":
            displayLibrary(
                "Liked Videos",
                videos.filter(video => likedVideos.has(video.id))
            );
            break;

        case "playlists":
            displayPlaylists();
            break;

        case "music":
        case "gaming":
        case "technology":
            currentCategory =
                page.charAt(0).toUpperCase() + page.slice(1);
            showElement(videoGrid, "");
            showElement(pageTitle, "");
            if (pageTitle) pageTitle.textContent = currentCategory;
            displayVideos(getFilteredVideos());
            break;

        default:
            showElement(pageTitle, "");
            if (pageTitle) pageTitle.textContent = "Coming Soon";
    }
}

$$(".nav-item, .nav-btn, [data-page]").forEach(button => {
    button.addEventListener("click", () => {
        const page = button.dataset.page;
        if (page) showPage(page);
    });
});

/* ------------------------- LOGO / HOME BUTTON ------------------------- */

if (logoBtn) {
    logoBtn.addEventListener("click", showHome);
}

/* ------------------------- SIDEBAR MENU ------------------------- */

if (menuBtn) {
    menuBtn.addEventListener("click", () => {
        if (sidebar) sidebar.classList.toggle("collapsed");
        if (mainContent) mainContent.classList.toggle("sidebar-collapsed");
    });
}

/* ------------------------- DARK / LIGHT MODE ------------------------- */

if (themeBtn) {
    themeBtn.addEventListener("click", () => {
        document.body.classList.toggle("light");

        themeBtn.textContent =
            document.body.classList.contains("light")
                ? "🌙"
                : "☀️";
    });
}

/* ------------------------- SEARCH ------------------------- */

function performSearch() {
    currentSearch = searchInput ? searchInput.value.trim() : "";
    currentCategory = "All";

    hideAllMainPages();

    showElement(videoGrid, "");
    showElement(categories, "");
    showElement(pageTitle, "");

    if (pageTitle) {
        pageTitle.textContent = currentSearch
            ? `Search results for "${currentSearch}"`
            : "Home";
    }

    displayVideos(getFilteredVideos());
    setActiveNavigation("home");
}

if (searchForm) {
    searchForm.addEventListener("submit", event => {
        event.preventDefault();
        performSearch();
    });
}

if (searchInput) {
    searchInput.addEventListener("input", performSearch);
}

/* ------------------------- CATEGORY FILTERS ------------------------- */

$$(".category-btn, [data-category]").forEach(button => {
    button.addEventListener("click", () => {
        currentCategory =
            button.dataset.category || button.textContent.trim();

        currentSearch = "";

        if (searchInput) searchInput.value = "";

        hideAllMainPages();

        showElement(videoGrid, "");
        showElement(categories, "");
        showElement(pageTitle, "");

        if (pageTitle) pageTitle.textContent = currentCategory;

        $$(".category-btn, [data-category]").forEach(item => {
            item.classList.remove("active");
        });

        button.classList.add("active");

        displayVideos(getFilteredVideos());
        setActiveNavigation("home");
    });
});
/* =========================================================
   PART 3 — VIDEO WATCH PAGE
   ========================================================= */

/* ------------------------- OPEN VIDEO ------------------------- */

function openVideo(videoId) {
    const video = videos.find(item => item.id === videoId);
    if (!video) return;

    currentVideo = video;

    hideAllMainPages();

    hideElement(videoGrid);
    hideElement(categories);
    hideElement(pageTitle);

    if (watchPage) watchPage.classList.add("show");

    const title = $("#watchTitle");
    const channel = $("#watchChannel");
    const description = $("#videoDescription");
    const avatar = $("#watchAvatar");
    const views = $("#watchViews");

    if (title) title.textContent = video.title;
    if (channel) channel.textContent = video.channel;
    if (description) description.textContent = video.description;
    if (avatar) avatar.textContent = video.avatar || "C";
    if (views) views.textContent = video.views;

    if (videoPlayer) {
        videoPlayer.src = video.source;
        videoPlayer.load();
    }

    updateVideoButtons();
    console.log("Current video:", currentVideo);
    console.log("Like button:", $("#likeBtn"));
    console.log("Dislike button:", $("#dislikeBtn"));
    displayRecommendedVideos(video.id);

    watchHistory = [
        video,
        ...watchHistory.filter(item => item.id !== video.id)
    ];

    setActiveNavigation("");
}

/* ------------------------- VIDEO BUTTON STATES ------------------------- */


function updateVideoButtons() {
    if (!currentVideo) return;

    const likeBtn = $("#likeBtn");
    const dislikeBtn = $("#dislikeBtn");
    const saveBtn = $("#saveBtn");
    const subscribeBtn = $("#subscribeBtn");

    const videoId = currentVideo.id;

    if (likeBtn) {
        likeBtn.classList.toggle("active", likedVideos.has(videoId));
    }

    if (dislikeBtn) {
        dislikeBtn.classList.toggle("active", dislikedVideos.has(videoId));
    }

    if (saveBtn) {
        saveBtn.classList.toggle("active", savedVideos.has(videoId));
        saveBtn.textContent = savedVideos.has(videoId) ? "Saved" : "Save";
    }

    if (subscribeBtn) {
        const subscribed = subscribedChannels.has(currentVideo.channel);
        subscribeBtn.textContent = subscribed ? "Subscribed" : "Subscribe";
    }
}

/* ------------------------- UPDATE VIDEO BUTTONS ------------------------- */

function updateVideoButtons() {
    if (!currentVideo) return;


    const likeBtn = $("#likeBtn");
    const dislikeBtn = $("#dislikeBtn");

    if (!likeBtn || !dislikeBtn) return;

    likeBtn.classList.toggle(
        "active",
        likedVideos.has(currentVideo.id)
    );

    dislikeBtn.classList.toggle(
        "active",
        dislikedVideos.has(currentVideo.id)
    );
}

/* LIKE BUTTON */
document.addEventListener("click", function(event) {
    const button = event.target.closest("#likeBtn");

    if (!button || !currentVideo) return;

    const id = currentVideo.id;

    if (likedVideos.has(id)) {
        likedVideos.delete(id);
        button.classList.remove("active");
    } else {
        likedVideos.add(id);
        dislikedVideos.delete(id);

        button.classList.add("active");

        const dislikeBtn = $("#dislikeBtn");
        if (dislikeBtn) {
            dislikeBtn.classList.remove("active");
        }
    }

    updateVideoButtons();
});


/* DISLIKE BUTTON */
document.addEventListener("click", function(event) {
    const button = event.target.closest("#dislikeBtn");

    if (!button || !currentVideo) return;

    const id = currentVideo.id;

    if (dislikedVideos.has(id)) {
        dislikedVideos.delete(id);
    } else {
        dislikedVideos.add(id);
        likedVideos.delete(id);
    }

    updateVideoButtons();
});

/* ------------------------- SAVE VIDEO ------------------------- */

const saveBtn = $("#saveBtn");

if (saveBtn) {
    saveBtn.addEventListener("click", () => {
        if (!currentVideo) return;

        const id = currentVideo.id;

        if (savedVideos.has(id)) {
            savedVideos.delete(id);
        } else {
            savedVideos.add(id);
        }

        updateVideoButtons();
    });
}

/* ------------------------- SUBSCRIBE ------------------------- */

const subscribeBtn = $("#subscribeBtn");

if (subscribeBtn) {
    subscribeBtn.addEventListener("click", () => {
        if (!currentVideo) return;

        const channel = currentVideo.channel;

        if (subscribedChannels.has(channel)) {
            subscribedChannels.delete(channel);
        } else {
            subscribedChannels.add(channel);
        }

        updateVideoButtons();
    });
}

/* ------------------------- RECOMMENDED VIDEOS ------------------------- */

function displayRecommendedVideos(currentId) {
    const container = $("#recommendedVideos");
    if (!container) return;

    container.innerHTML = "";

    videos
        .filter(video => video.id !== currentId)
        .forEach(video => {
            const card = document.createElement("div");
            card.className = "recommended-card";

            card.innerHTML = `
                <img src="${escapeHTML(video.thumbnail)}"
                     alt="${escapeHTML(video.title)}">

                <div>
                    <h4>${escapeHTML(video.title)}</h4>
                    <p>${escapeHTML(video.channel)}</p>
                    <p>${escapeHTML(video.views)}</p>
                </div>
            `;

            card.addEventListener("click", () => openVideo(video.id));

            container.appendChild(card);
        });
}

/* ------------------------- PLAY / PAUSE ------------------------- */

const playPauseBtn = $("#playPauseBtn");

if (playPauseBtn && videoPlayer) {
    playPauseBtn.addEventListener("click", () => {
        if (videoPlayer.paused) {
            videoPlayer.play();
        } else {
            videoPlayer.pause();
        }
    });

    videoPlayer.addEventListener("play", () => {
        playPauseBtn.textContent = "Pause";
    });

    videoPlayer.addEventListener("pause", () => {
        playPauseBtn.textContent = "Play";
    });
}

/* ------------------------- VIDEO PROGRESS ------------------------- */

const progressBar = $("#progressBar");
const progressContainer = $("#progressContainer");
const currentTimeDisplay = $("#currentTime");
const durationDisplay = $("#duration");

function formatTime(seconds) {
    if (!Number.isFinite(seconds)) return "0:00";

    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);

    return `${minutes}:${String(remainingSeconds).padStart(2, "0")}`;
}

if (videoPlayer) {
    videoPlayer.addEventListener("timeupdate", () => {
        const duration = videoPlayer.duration;

        if (progressBar && duration) {
            progressBar.style.width =
                `${(videoPlayer.currentTime / duration) * 100}%`;
        }

        if (currentTimeDisplay) {
            currentTimeDisplay.textContent =
                formatTime(videoPlayer.currentTime);
        }
    });

    videoPlayer.addEventListener("loadedmetadata", () => {
        if (durationDisplay) {
            durationDisplay.textContent =
                formatTime(videoPlayer.duration);
        }
    });
}

if (progressContainer && videoPlayer) {
    progressContainer.addEventListener("click", event => {
        const rectangle = progressContainer.getBoundingClientRect();
        const percentage =
            (event.clientX - rectangle.left) / rectangle.width;

        if (videoPlayer.duration) {
            videoPlayer.currentTime =
                percentage * videoPlayer.duration;
        }
    });
}

/* ------------------------- MUTE / VOLUME ------------------------- */

const muteBtn = $("#muteBtn");
const volumeSlider = $("#volumeSlider");

if (muteBtn && videoPlayer) {
    muteBtn.addEventListener("click", () => {
        videoPlayer.muted = !videoPlayer.muted;
        muteBtn.textContent = videoPlayer.muted ? "Unmute" : "Mute";
    });
}

if (volumeSlider && videoPlayer) {
    volumeSlider.addEventListener("input", () => {
        videoPlayer.volume = Number(volumeSlider.value);
        videoPlayer.muted = videoPlayer.volume === 0;
    });
}

/* ------------------------- PLAYBACK SPEED ------------------------- */

const speedSelect = $("#speedSelect");

if (speedSelect && videoPlayer) {
    speedSelect.addEventListener("change", () => {
        videoPlayer.playbackRate = Number(speedSelect.value);
    });
}

/* ------------------------- FULLSCREEN ------------------------- */

const fullscreenBtn = $("#fullscreenBtn");

if (fullscreenBtn && videoPlayer) {
    fullscreenBtn.addEventListener("click", () => {
        if (videoPlayer.requestFullscreen) {
            videoPlayer.requestFullscreen();
        }
    });
}

/* ------------------------- COMMENTS ------------------------- */

let videoComments = [];

const commentForm = $("#commentForm");
const commentInput = $("#commentInput");
const commentsList = $("#commentsList");

if (commentForm && commentInput) {
    commentForm.addEventListener("submit", event => {
        event.preventDefault();

        const comment = commentInput.value.trim();

        if (!comment || !currentVideo) return;

        videoComments.push({
            videoId: currentVideo.id,
            text: comment
        });

        commentInput.value = "";
        displayComments();
    });
}

function displayComments() {
    if (!commentsList || !currentVideo) return;

    commentsList.innerHTML = "";

    const comments = videoComments.filter(
        comment => comment.videoId === currentVideo.id
    );

    comments.forEach(comment => {
        const item = document.createElement("p");
        item.textContent = comment.text;
        commentsList.appendChild(item);
    });
}

/* =========================================================
   PART 4 — SHORTS AND SUBSCRIPTIONS
   ========================================================= */

/* ------------------------- SHORTS DATA ------------------------- */

const shorts = [
    {
        id: 101,
        title: "Beautiful Worship",
        channel: "Neon Adejo music",
        source: "/shorts/Download (19).mp4",
        likes: 250
    },

    {
        id: 102,
        title: "Ozeba Ozeba ozeba Ozeba ozeba",
        channel: "Swag Edits",
        source: "/shorts/Download (20).mp4",
        likes: 180
    },

    {
        id: 103,
        title: "I am Favoured ooh",
        channel: "The WarShip Crew",
        source: "/shorts/Download (21).mp4",
        likes: 500
    },

    {
        id: 104,
        title: "Sung JiWoo X A rank Assasin hunter",
        channel: "WillG Anime",
        source: "/shorts/Download (22).mp4",
        likes: 581
    },

    {
        id: 105,
        title: "10 Window Shourtcuts you oughta know",
        channel: "Computer Village",
        source: "/shorts/Download (23).mp4",
        likes: 721
    },

    {
        id: 106,
        title: "Iba ohh",
        channel: "Word in motion",
        source: "/shorts/Download (24).mp4",
        likes: 500
    },

    {
        id: 107,
        title: "Very funny individuals",
        channel: "Filipino core",
        source: "/shorts/Download (25).mp4",
        likes: 500
    },

    {
        id: 108,
        title: "Avengerszzzzz",
        channel: "Marvel movies",
        source: "/shorts/Download (26).mp4",
        likes: 500
    },

    {
        id: 109,
        title: "Life Truth",
        channel: "Sbprez",
        source: "/shorts/Download (27).mp4",
        likes: 500
    },

    {
        id: 110,
        title: "Yshadey",
        channel: "Jesus soldier",
        source: "/shorts/Download (28).mp4",
        likes: 500
    }
];

let shortsObserver = null;

/* ------------------------- DISPLAY SHORTS ------------------------- */

function displayShorts() {
    if (!shortsPage || !shortsFeed) return;

    shortsPage.classList.add("show");

    if (pageTitle) pageTitle.textContent = "Shorts";

    shortsFeed.innerHTML = "";

    if (shortsObserver) {
        shortsObserver.disconnect();
    }

    shorts.forEach(short => {
        const card = document.createElement("div");
        card.className = "short-card";

        card.innerHTML = `
            <video src="${escapeHTML(short.source)}"
                   class="short-video"
                   loop
                   muted
                   playsinline></video>

            <div class="short-info">
                <h3>${escapeHTML(short.title)}</h3>
                <p>${escapeHTML(short.channel)}</p>

                <button class="short-like-btn">
                    ${likedShorts.has(short.id) ? "Liked" : "Like"}
                </button>

                <button class="short-mute-btn">Unmute</button>
            </div>
        `;

        const video = $(".short-video", card);
        const likeButton = $(".short-like-btn", card);
        const muteButton = $(".short-mute-btn", card);

        likeButton.addEventListener("click", () => {
            if (likedShorts.has(short.id)) {
                likedShorts.delete(short.id);
                likeButton.textContent = "Like";
            } else {
                likedShorts.add(short.id);
                likeButton.textContent = "Liked";
            }
        });

        muteButton.addEventListener("click", () => {
            video.muted = !video.muted;
            muteButton.textContent = video.muted ? "Unmute" : "Mute";
        });

        shortsFeed.appendChild(card);
    });

    shortsObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            const video = entry.target;

            if (entry.isIntersecting) {
                video.play().catch(() => {});
            } else {
                video.pause();
            }
        });
    }, {
        threshold: 0.7
    });

    $$(".short-video", shortsFeed).forEach(video => {
        shortsObserver.observe(video);
    });
}

/* ------------------------- SUBSCRIPTIONS ------------------------- */

function displaySubscriptions() {
    if (!subscriptionsPage || !subscriptionVideos) return;

    subscriptionsPage.classList.add("show");

    if (pageTitle) pageTitle.textContent = "Subscriptions";

    subscriptionVideos.innerHTML = "";

    const subscribedVideos = videos.filter(video =>
        subscribedChannels.has(video.channel)
    );

    if (!subscribedVideos.length) {
        subscriptionVideos.innerHTML = `
            <p>You haven't subscribed to any channels yet.</p>
        `;
        return;
    }

    subscribedVideos.forEach(video => {
        const card = document.createElement("div");
        card.className = "video-card";

        card.innerHTML = `
            <img src="${escapeHTML(video.thumbnail)}"
                 alt="${escapeHTML(video.title)}">

            <div class="video-card-info">
                <h3>${escapeHTML(video.title)}</h3>
                <p>${escapeHTML(video.channel)}</p>
                <p>${escapeHTML(video.views)}</p>
            </div>
        `;

        card.addEventListener("click", () => openVideo(video.id));

        subscriptionVideos.appendChild(card);
    });
}

/* =========================================================
   PART 5 — LIBRARY, CHANNEL AND PLAYLISTS
   ========================================================= */

/* ------------------------- STAGE 5: LIBRARY ------------------------- */

function displayLibrary(title, videoList) {
    if (!libraryPage || !libraryGrid) return;

    libraryPage.classList.add("show");

    if (libraryTitle) {
        libraryTitle.textContent = title;
    }

    libraryGrid.innerHTML = "";

    if (!videoList.length) {
        libraryGrid.innerHTML = `
            <p class="coming-soon">Nothing here yet.</p>
        `;
        return;
    }

    videoList.forEach(video => {
        const card = document.createElement("div");
        card.className = "video-card";

        card.innerHTML = `
            <img src="${escapeHTML(video.thumbnail)}"
                 alt="${escapeHTML(video.title)}">

            <div class="video-card-info">
                <h3>${escapeHTML(video.title)}</h3>
                <p>${escapeHTML(video.channel)}</p>
                <p>${escapeHTML(video.views)}</p>
            </div>
        `;

        card.addEventListener("click", () => openVideo(video.id));

        libraryGrid.appendChild(card);
    });
}

/* ------------------------- STAGE 6: YOUR CHANNEL ------------------------- */

let channelDescription =
    "Welcome to my CyberTUBE channel! Subscribe for amazing videos.";

function displayChannel() {
    if (!channelPage) return;

    channelPage.classList.add("show");

    if (pageTitle) pageTitle.textContent = "Your Channel";

    const description = $("#channelDescription");

    if (description) {
        description.textContent = channelDescription;
    }

    displayChannelVideos();
}

function displayChannelVideos() {
    if (!channelVideoGrid) return;

    channelVideoGrid.innerHTML = "";

    const myVideos = videos.filter(video =>
        video.channel === "CyberSmith"
    );

    if (!myVideos.length) {
        channelVideoGrid.innerHTML = `
            <p>You haven't uploaded any videos yet.</p>
        `;
        return;
    }

    myVideos.forEach(video => {
        const card = document.createElement("div");
        card.className = "video-card";

        card.innerHTML = `
            <img src="${escapeHTML(video.thumbnail)}"
                 alt="${escapeHTML(video.title)}">

            <div class="video-card-info">
                <h3>${escapeHTML(video.title)}</h3>
                <p>${escapeHTML(video.views)}</p>
            </div>
        `;

        card.addEventListener("click", () => openVideo(video.id));

        channelVideoGrid.appendChild(card);
    });
}

/* ------------------------- EDIT CHANNEL ------------------------- */

const editChannelBtn = $("#editChannelBtn");

if (editChannelBtn) {
    editChannelBtn.addEventListener("click", () => {
        const newDescription = prompt(
            "Enter your new channel description:",
            channelDescription
        );

        if (newDescription !== null) {
            channelDescription = newDescription.trim();

            const description = $("#channelDescription");

            if (description) {
                description.textContent = channelDescription;
            }
        }
    });
}

/* ------------------------- STAGE 7: PLAYLISTS ------------------------- */

function displayPlaylists() {
    if (!playlistPage) return;

    playlistPage.classList.add("show");

    if (pageTitle) pageTitle.textContent = "Playlists";

    const playlistGrid = $("#playlistGrid");
    const playlistDetails = $("#playlistDetails");

    showElement(playlistGrid, "");
    hideElement(playlistDetails);

    renderPlaylists();
}

function renderPlaylists() {
    const playlistGrid = $("#playlistGrid");

    if (!playlistGrid) return;

    playlistGrid.innerHTML = "";

    if (!playlists.length) {
        playlistGrid.innerHTML = `
            <p>You haven't created any playlists yet.</p>
        `;
        return;
    }

    playlists.forEach(playlist => {
        const card = document.createElement("div");
        card.className = "playlist-card";

        card.innerHTML = `
            <h3>${escapeHTML(playlist.name)}</h3>
            <p>${playlist.videoIds.length} videos</p>
            <button class="open-playlist-btn">Open Playlist</button>
        `;

        $(".open-playlist-btn", card).addEventListener("click", () => {
            openPlaylist(playlist.id);
        });

        playlistGrid.appendChild(card);
    });
}

/* ------------------------- CREATE PLAYLIST ------------------------- */

const createPlaylistBtn = $("#createPlaylistBtn");

if (createPlaylistBtn) {
    createPlaylistBtn.addEventListener("click", () => {
        const name = prompt("Enter your playlist name:");

        if (!name || !name.trim()) return;

        playlists.push({
            id: Date.now(),
            name: name.trim(),
            videoIds: []
        });

        renderPlaylists();
    });
}

/* ------------------------- OPEN PLAYLIST ------------------------- */

function openPlaylist(playlistId) {
    const playlist = playlists.find(item => item.id === playlistId);

    if (!playlist) return;

    currentPlaylist = playlist;

    const playlistGrid = $("#playlistGrid");
    const playlistDetails = $("#playlistDetails");
    const playlistName = $("#playlistName");
    const playlistVideos = $("#playlistVideos");

    hideElement(playlistGrid);
    showElement(playlistDetails, "");

    if (playlistName) {
        playlistName.textContent = playlist.name;
    }

    if (!playlistVideos) return;

    playlistVideos.innerHTML = "";

    const selectedVideos = videos.filter(video =>
        playlist.videoIds.includes(video.id)
    );

    if (!selectedVideos.length) {
        playlistVideos.innerHTML = `
            <p>This playlist is empty.</p>
        `;
        return;
    }

    selectedVideos.forEach(video => {
        const card = document.createElement("div");
        card.className = "video-card";

        card.innerHTML = `
            <img src="${escapeHTML(video.thumbnail)}"
                 alt="${escapeHTML(video.title)}">

            <div class="video-card-info">
                <h3>${escapeHTML(video.title)}</h3>
                <p>${escapeHTML(video.channel)}</p>
            </div>
        `;

        card.addEventListener("click", () => openVideo(video.id));

        playlistVideos.appendChild(card);
    });
}

/* ------------------------- BACK TO PLAYLISTS ------------------------- */

const backToPlaylistsBtn = $("#backToPlaylistsBtn");

if (backToPlaylistsBtn) {
    backToPlaylistsBtn.addEventListener("click", () => {
        currentPlaylist = null;

        showElement($("#playlistGrid"), "");
        hideElement($("#playlistDetails"));
    });
}

/* ------------------------- ADD VIDEO TO PLAYLIST ------------------------- */

const addToPlaylistBtn = $("#addToPlaylistBtn");

if (addToPlaylistBtn) {
    addToPlaylistBtn.addEventListener("click", () => {
        if (!currentVideo) {
            alert("Open a video first.");
            return;
        }

        if (!playlists.length) {
            alert("Create a playlist first.");
            return;
        }

        const names = playlists
            .map((playlist, index) => `${index + 1}. ${playlist.name}`)
            .join("\n");

        const choice = prompt(
            `Choose a playlist number:\n${names}`
        );

        if (choice === null) return;

        const index = Number(choice) - 1;
        const playlist = playlists[index];

        if (!playlist) {
            alert("Invalid playlist number.");
            return;
        }

        if (playlist.videoIds.includes(currentVideo.id)) {
            alert("This video is already in that playlist.");
            return;
        }

        playlist.videoIds.push(currentVideo.id);

        alert("Video added to playlist!");
    });
}

/* =========================================================
   PART 6 — NOTIFICATIONS, VOICE SEARCH AND UPLOADS
   ========================================================= */

/* ------------------------- STAGE 8: NOTIFICATIONS ------------------------- */

function displayNotifications() {
    const notificationList = $("#notificationList");
    const notificationCount = $("#notificationCount");

    if (notificationList) {
        notificationList.innerHTML = "";

        if (!notifications.length) {
            notificationList.innerHTML =
                "<p>No notifications yet.</p>";
        }

        notifications.forEach(notification => {
            const item = document.createElement("div");
            item.className = "notification-item";

            item.textContent = notification.message;

            notificationList.appendChild(item);
        });
    }

    if (notificationCount) {
        notificationCount.textContent = notifications.filter(
            item => !item.read
        ).length;

        notificationCount.style.display =
            notifications.some(item => !item.read) ? "" : "none";
    }
}

/* ------------------------- OPEN NOTIFICATIONS ------------------------- */

const notificationBtn = $("#notificationBtn");
const notificationPanel = $("#notificationPanel");
const closeNotificationsBtn = $("#closeNotificationsBtn");

if (notificationBtn) {
    notificationBtn.addEventListener("click", () => {
        if (!notificationPanel) return;

        notificationPanel.classList.toggle("show");
        displayNotifications();
    });
}

if (closeNotificationsBtn) {
    closeNotificationsBtn.addEventListener("click", () => {
        hideElement(notificationPanel);
        if (notificationPanel) {
            notificationPanel.classList.remove("show");
        }
    });
}

/* ------------------------- MARK ALL AS READ ------------------------- */

const markAllReadBtn = $("#markAllReadBtn");

if (markAllReadBtn) {
    markAllReadBtn.addEventListener("click", () => {
        notifications.forEach(item => {
            item.read = true;
        });

        displayNotifications();
    });
}

/* ------------------------- ADD NOTIFICATION ------------------------- */

function addNotification(message) {
    notifications.unshift({
        id: Date.now(),
        message,
        read: false
    });

    displayNotifications();
}

/* ------------------------- VOICE SEARCH ------------------------- */

const voiceSearchBtn = $("#voiceSearchBtn");

if (voiceSearchBtn) {
    voiceSearchBtn.addEventListener("click", () => {
        const SpeechRecognition =
            window.SpeechRecognition ||
            window.webkitSpeechRecognition;

        if (!SpeechRecognition) {
            alert("Voice search is not supported by this browser.");
            return;
        }

        const recognition = new SpeechRecognition();

        recognition.lang = "en-US";
        recognition.interimResults = false;

        recognition.onstart = () => {
            voiceSearchBtn.textContent = "Listening...";
        };

        recognition.onresult = event => {
            const spokenText =
                event.results[0][0].transcript;

            if (searchInput) {
                searchInput.value = spokenText;
            }

            performSearch();
        };

        recognition.onerror = () => {
            alert("Voice search could not hear you. Try again.");
        };

        recognition.onend = () => {
            voiceSearchBtn.textContent = "🎤";
        };

        recognition.start();
    });
}

/* =========================================================
   STAGE 4 — UPLOAD AND PUBLISH VIDEOS
   ========================================================= */

const createBtn = $("#createBtn");
const uploadModal = $("#uploadModal");
const closeUploadBtn = $("#closeUploadBtn");
const uploadForm = $("#uploadForm");
const videoFile = $("#videoFile");
const uploadPreview = $("#uploadPreview");

const videoTitleInput = $("#videoTitle");
const videoDescriptionInput = $("#videoDescription");


/* CREATE BUTTON */
if (createBtn && uploadModal) {
    createBtn.addEventListener("click", () => {
        uploadModal.style.display = "flex";
        uploadModal.classList.add("show");
    });
}

/* CLOSE UPLOAD MODAL */
if (closeUploadBtn && uploadModal) {
    closeUploadBtn.addEventListener("click", () => {
        uploadModal.style.display = "none";
        uploadModal.classList.remove("show");
    });
}

/* ------------------------- VIDEO PREVIEW ------------------------- */

if (videoFile && uploadPreview) {
    videoFile.addEventListener("change", () => {
        const file = videoFile.files[0];

        if (!file) return;

        if (!file.type.startsWith("video/")) {
            alert("Please select a video file.");
            videoFile.value = "";
            return;
        }

        const previewURL = URL.createObjectURL(file);

        uploadedVideoURLs.push(previewURL);

        uploadPreview.src = previewURL;
        uploadPreview.load();

        showElement(uploadPreview, "");
    });
}

/* ------------------------- PUBLISH VIDEO ------------------------- */

if (uploadForm) {
    uploadForm.addEventListener("submit", event => {
        event.preventDefault();

        const file = videoFile?.files[0];
        const title = videoTitleInput?.value.trim();
        const description =
            videoDescriptionInput?.value.trim();

        if (!file || !title) {
            alert("Please select a video and enter a title.");
            return;
        }

        const source = URL.createObjectURL(file);

        uploadedVideoURLs.push(source);

        const newVideo = {
            id: Date.now(),
            title,
            channel: "CyberSmith",
            views: "0 views",
            time: "Just now",
            category: "All",
            avatar: "C",
            thumbnail:
                "https://images.unsplash.com/photo-1492619375914-88005aa9e8fb?w=700",
            source,
            description: description || "No description added.",
            likes: 0
        };

        videos.unshift(newVideo);

        refreshHomeVideos();
        displayChannelVideos();

        addNotification(`Your video "${title}" was published!`);

        uploadForm.reset();

        if (uploadPreview) {
            uploadPreview.removeAttribute("src");
            hideElement(uploadPreview);
        }

        hideElement(uploadModal);

        alert("Your video has been published!");

        showHome();
    });
}

/* =========================================================
   FINAL STARTUP
   ========================================================= */

displayVideos(videos);
displayNotifications();
showHome();