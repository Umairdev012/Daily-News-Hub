/* ==========================================
NEWS.JS
Daily News Hub
========================================== */

const NewsModule = (() => {

    let heroArticles = [];
    let currentSlide = 0;
    let slideshowInterval = null;

    /* ==========================
       HERO SLIDESHOW
    ========================== */

    const renderHeroSlideshow = (articles = []) => {

        heroArticles = articles.slice(0, 5);

        const heroSlider =
            document.getElementById("heroSlider");

        const heroDots =
            document.getElementById("heroDots");

        if (!heroSlider) return;

        heroSlider.innerHTML = "";
        heroDots.innerHTML = "";

        heroArticles.forEach((article, index) => {

            const slide =
                document.createElement("div");

            slide.className =
                `hero-slide ${index === 0 ? "active" : ""}`;

            slide.style.backgroundImage =
                `url(${article.urlToImage || getImageFallback(article.category)})`;

            slide.innerHTML = `
                <div class="hero-overlay"></div>

                <div class="hero-content">

                    <div class="hero-meta">

                        <span class="hero-badge">
                            ${Utils.getReadableCategory(article.category || "general")}
                        </span>

                        <span>
                            ${article.source?.name || "Unknown"} •
                            ${Utils.formatRelativeTime(article.publishedAt)}
                        </span>

                    </div>

                    <h2>
                        ${Utils.sanitizeHTML(article.title)}
                    </h2>

                    <p>
                        ${Utils.truncateText(article.description || "", 180)}
                    </p>

                    <br>

                    <a
                        href="${article.url}"
                        target="_blank"
                        rel="noopener noreferrer"
                        class="btn btn-primary">

                        Read Full Article

                    </a>

                </div>
            `;

            heroSlider.appendChild(slide);

            const dot =
                document.createElement("div");

            dot.className =
                `hero-dot ${index === 0 ? "active" : ""}`;

            dot.dataset.index = index;

            dot.addEventListener(
                "click",
                () => goToSlide(index)
            );

            heroDots.appendChild(dot);
        });

        startSlideshow();
    };

    const goToSlide = (index) => {

        const slides =
            document.querySelectorAll(".hero-slide");

        const dots =
            document.querySelectorAll(".hero-dot");

        slides.forEach(slide =>
            slide.classList.remove("active")
        );

        dots.forEach(dot =>
            dot.classList.remove("active")
        );

        if (slides[index]) {
            slides[index].classList.add("active");
        }

        if (dots[index]) {
            dots[index].classList.add("active");
        }

        currentSlide = index;
    };

    const startSlideshow = () => {

        stopSlideshow();

        slideshowInterval =
            setInterval(() => {

                currentSlide++;

                if (
                    currentSlide >=
                    heroArticles.length
                ) {
                    currentSlide = 0;
                }

                goToSlide(currentSlide);

            }, 5000);

        const hero =
            document.getElementById("heroSlider");

        if (hero) {

            hero.addEventListener(
                "mouseenter",
                stopSlideshow
            );

            hero.addEventListener(
                "mouseleave",
                startSlideshow
            );
        }
    };

    const stopSlideshow = () => {

        if (slideshowInterval) {

            clearInterval(
                slideshowInterval
            );

            slideshowInterval = null;
        }
    };

    /* ==========================
       BREAKING NEWS TICKER
    ========================== */

    const renderBreakingTicker = (
        articles = []
    ) => {

        const ticker =
            document.getElementById(
                "breakingTicker"
            );

        if (!ticker) return;

        ticker.innerHTML = "";

        articles.slice(0, 10).forEach(
            article => {

                const link =
                    document.createElement("a");

                link.href = article.url;

                link.target = "_blank";

                link.rel =
                    "noopener noreferrer";

                link.textContent =
                    article.title + " • ";

                ticker.appendChild(link);
            }
        );
    };

    /* ==========================
       ARTICLE CARD
    ========================== */

    const renderArticleCard = (
        article,
        viewMode = "grid"
    ) => {

        const readingTime =
            calculateReadingTime(
                article.description || ""
            );

        const bookmarked =
            window.UI?.isBookmarked?.(
                article.url
            );

        return `
        <article class="article-card glass-card fade-in">

            <div class="article-image">

                <span
                    class="category-badge category-${article.category || "general"}">

                    ${Utils.getReadableCategory(
                        article.category || "general"
                    )}

                </span>

                <button
                    class="bookmark-btn ${bookmarked ? "active" : ""}"
                    data-bookmark="${article.url}">

                    <i class="fas fa-bookmark"></i>

                </button>

                <img
                    data-src="${article.urlToImage || getImageFallback(article.category)}"
                    alt="News Image">

            </div>

            <div class="article-content">

                <div class="article-meta">

                    <div class="source-info">

                        <img
                            src="${getSourceFavicon(article.url)}"
                            alt="favicon">

                        <span>
                            ${article.source?.name || "Unknown"}
                        </span>

                    </div>

                    <span>
                        ${Utils.formatRelativeTime(
                            article.publishedAt
                        )}
                    </span>

                </div>

                <h3
                    class="article-title"
                    data-article='${encodeURIComponent(
                        JSON.stringify(article)
                    )}'>

                    ${Utils.sanitizeHTML(
                        article.title
                    )}

                </h3>

                <p class="article-description">

                    ${Utils.sanitizeHTML(
                        article.description || ""
                    )}

                </p>

                <div class="article-footer">

                    <div>

                        <small>
                            ${article.author || "Unknown Author"}
                        </small>

                        <br>

                        <span class="reading-time">
                            ${readingTime}
                        </span>

                    </div>

                    <div class="article-actions">

                        <a
                            href="${article.url}"
                            target="_blank"
                            rel="noopener noreferrer"
                            class="btn btn-primary">

                            Read More

                        </a>

                        <button
                            class="btn btn-secondary share-btn"
                            data-url="${article.url}">

                            Share

                        </button>

                    </div>

                </div>

            </div>

        </article>
        `;
    };

    /* ==========================
       GRID VIEW
    ========================== */

    const renderArticleGrid = (
        articles = [],
        append = false
    ) => {

        const grid =
            document.getElementById(
                "newsGrid"
            );

        if (!grid) return;

        grid.classList.remove(
            "list-view"
        );

        const html =
            articles.map(article =>
                renderArticleCard(
                    article,
                    "grid"
                )
            ).join("");

        if (append) {
            grid.insertAdjacentHTML(
                "beforeend",
                html
            );
        } else {
            grid.innerHTML = html;
        }

        Utils.lazyLoadImages();
    };

    /* ==========================
       LIST VIEW
    ========================== */

    const renderArticleList = (
        articles = [],
        append = false
    ) => {

        const grid =
            document.getElementById(
                "newsGrid"
            );

        if (!grid) return;

        grid.classList.add(
            "list-view"
        );

        const html =
            articles.map(article =>
                renderArticleCard(
                    article,
                    "list"
                )
            ).join("");

        if (append) {
            grid.insertAdjacentHTML(
                "beforeend",
                html
            );
        } else {
            grid.innerHTML = html;
        }

        Utils.lazyLoadImages();
    };

    /* ==========================
       SKELETONS
    ========================== */

    const renderSkeletons = (
        count = 6
    ) => {

        const grid =
            document.getElementById(
                "newsGrid"
            );

        let html = "";

        for (
            let i = 0;
            i < count;
            i++
        ) {
            html += `
            <div class="skeleton-card"></div>
            `;
        }

        grid.innerHTML = html;
    };

    /* ==========================
       RESULT COUNT
    ========================== */

    const updateResultsCount = (
        total,
        shown
    ) => {

        const counter =
            document.getElementById(
                "resultsCount"
            );

        if (!counter) return;

        counter.textContent =
            `Showing ${shown} of ${total} results`;
    };

    /* ==========================
       LOAD MORE
    ========================== */

    const loadMoreNews = () => {

        if (
            typeof App === "undefined"
        ) return;

        App.state.page++;

        App.fetchNews(true);
    };

    /* ==========================
       HELPERS
    ========================== */

    const calculateReadingTime =
        (text) => {

        return (
            Utils.calculateReadingTime(
                text
            ) + " min read"
        );
    };

    const getSourceFavicon = (
        url
    ) => {

        try {

            const domain =
                new URL(url).hostname;

            return `https://www.google.com/s2/favicons?domain=${domain}`;

        } catch {

            return `https://www.google.com/favicon.ico`;
        }
    };

    const getImageFallback = (
        category = "general"
    ) => {

        return `https://picsum.photos/600/400?random=${Math.floor(Math.random() * 1000)}`;
    };

    return {

        renderHeroSlideshow,
        startSlideshow,
        stopSlideshow,
        goToSlide,

        renderBreakingTicker,

        renderArticleGrid,
        renderArticleList,
        renderArticleCard,

        renderSkeletons,

        updateResultsCount,

        loadMoreNews,

        calculateReadingTime,

        getSourceFavicon,

        getImageFallback
    };

})();