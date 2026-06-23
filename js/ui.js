/* ==========================================
UI.JS
Daily News Hub
========================================== */

const UI = (() => {

    const BOOKMARK_KEY =
        "newshub_bookmarks";

    /* ==========================
       CATEGORY SWITCH
    ========================== */

    const switchCategory = (
        category
    ) => {

        App.state.category =
            category;

        App.state.page = 1;

        document
            .querySelectorAll(
                ".category-pill"
            )
            .forEach(btn =>
                btn.classList.remove(
                    "active"
                )
            );

        const active =
            document.querySelector(
                `[data-category="${category}"]`
            );

        if (active) {
            active.classList.add(
                "active"
            );
        }

        updateCategoryHeader(
            category
        );

        document.title =
            `${Utils.getReadableCategory(category)} News | Daily News Hub`;

        Utils.smoothScrollTop();

        App.fetchNews();
    };

    /* ==========================
       COUNTRY SWITCH
    ========================== */

    const switchCountry = (
        code,
        name = ""
    ) => {

        App.state.country =
            code;

        App.state.page = 1;

        Utils.smoothScrollTop();

        App.fetchNews();

        showToast(
            "success",
            `Country changed to ${name || code.toUpperCase()}`
        );
    };

    /* ==========================
       CATEGORY HEADER
    ========================== */

    const updateCategoryHeader = (
        category
    ) => {

        const header =
            document.getElementById(
                "categoryHeader"
            );

        if (!header) return;

        const descriptions = {

            general:
                "Latest breaking stories and top headlines.",

            technology:
                "Technology, gadgets and innovation news.",

            business:
                "Business, finance and startup updates.",

            sports:
                "Sports coverage from around the world.",

            health:
                "Health and medical news updates.",

            entertainment:
                "Movies, TV and celebrity stories.",

            science:
                "Science discoveries and research updates."

        };

        header.innerHTML = `
            <h2>
                ${Utils.getReadableCategory(category)}
            </h2>

            <p>
                ${descriptions[category]}
            </p>
        `;
    };

    /* ==========================
       ARTICLE MODAL
    ========================== */

    const openArticleModal = (
        article
    ) => {

        const modal =
            document.getElementById(
                "articleModal"
            );

        const content =
            document.getElementById(
                "articleModalContent"
            );

        if (!modal || !content)
            return;

        const readingTime =
            Utils.calculateReadingTime(
                article.description || ""
            );

        content.innerHTML = `
        <img
            class="modal-image"
            src="${
                article.urlToImage ||
                NewsModule.getImageFallback(
                    article.category
                )
            }"
            alt="Article">

        <span class="category-badge">
            ${Utils.getReadableCategory(
                article.category ||
                "general"
            )}
        </span>

        <h2 class="modal-title">
            ${Utils.sanitizeHTML(
                article.title
            )}
        </h2>

        <div class="modal-meta">

            <span>
                ${article.author || "Unknown"}
            </span>

            <span>
                ${article.source?.name || "Unknown"}
            </span>

            <span>
                ${Utils.formatDate(
                    article.publishedAt
                )}
            </span>

            <span>
                ${readingTime} min read
            </span>

        </div>

        <div class="modal-description">

            ${
                Utils.sanitizeHTML(
                    article.description ||
                    ""
                )
            }

        </div>

        <div class="share-buttons">

            <a
                href="${article.url}"
                target="_blank"
                rel="noopener noreferrer"
                class="btn btn-primary">

                Read Full Article

            </a>

            <button
                class="btn btn-secondary"
                onclick="UI.shareArticle(window.currentArticle,'copy')">

                Copy Link

            </button>

            <button
                class="btn btn-secondary"
                onclick="UI.shareArticle(window.currentArticle,'twitter')">

                Twitter

            </button>

            <button
                class="btn btn-secondary"
                onclick="UI.shareArticle(window.currentArticle,'whatsapp')">

                WhatsApp

            </button>

            <button
                class="btn btn-secondary"
                onclick="UI.shareArticle(window.currentArticle,'facebook')">

                Facebook

            </button>

        </div>
        `;

        window.currentArticle =
            article;

        modal.classList.add(
            "active"
        );

        document.body.style
            .overflow = "hidden";
    };

    const closeArticleModal =
        () => {

        const modal =
            document.getElementById(
                "articleModal"
            );

        modal?.classList.remove(
            "active"
        );

        document.body.style
            .overflow = "";
    };

    /* ==========================
       BOOKMARKS
    ========================== */

    const getBookmarks = () => {

        return (
            Utils.storage.get(
                BOOKMARK_KEY,
                []
            ) || []
        );
    };

    const isBookmarked = (
        url
    ) => {

        return getBookmarks().some(
            item => item.url === url
        );
    };

    const toggleBookmark = (
        article
    ) => {

        let bookmarks =
            getBookmarks();

        const exists =
            bookmarks.find(
                item =>
                    item.url ===
                    article.url
            );

        if (exists) {

            bookmarks =
                bookmarks.filter(
                    item =>
                        item.url !==
                        article.url
                );

            showToast(
                "info",
                "Bookmark removed"
            );

        } else {

            if (
                bookmarks.length >=
                50
            ) {
                bookmarks.pop();
            }

            bookmarks.unshift(
                article
            );

            showToast(
                "success",
                "Article bookmarked!"
            );
        }

        Utils.storage.set(
            BOOKMARK_KEY,
            bookmarks
        );

        renderBookmarksSidebar();
    };

    const renderBookmarksSidebar =
        () => {

        const container =
            document.getElementById(
                "bookmarksContainer"
            );

        if (!container) return;

        const bookmarks =
            getBookmarks();

        if (
            bookmarks.length === 0
        ) {

            container.innerHTML =
                `
                <p>No saved articles yet</p>
            `;

            return;
        }

        container.innerHTML =
            bookmarks
                .slice(0, 10)
                .map(
                    article => `
            <div class="bookmark-item">

                <img
                    src="${
                        article.urlToImage
                    }"
                    alt="bookmark">

                <div class="bookmark-info">

                    <small>
                    ${Utils.truncateText(
                        article.title,
                        50
                    )}
                    </small>

                </div>

                <button
                    class="bookmark-remove"
                    data-remove="${
                        article.url
                    }">

                    ×

                </button>

            </div>
            `
                )
                .join("");
    };

    const renderBookmarksPage =
        () => {

        const grid =
            document.getElementById(
                "bookmarksGrid"
            );

        if (!grid) return;

        const bookmarks =
            getBookmarks();

        grid.innerHTML =
            bookmarks
                .map(article =>
                    NewsModule.renderArticleCard(
                        article
                    )
                )
                .join("");
    };

    const exportBookmarks =
        () => {

        Utils.downloadJSON(
            getBookmarks(),
            "daily-news-bookmarks.json"
        );

        showToast(
            "success",
            "Bookmarks exported"
        );
    };

    /* ==========================
       SIDEBAR
    ========================== */

    const renderTrending = (
        articles = []
    ) => {

        const container =
            document.getElementById(
                "trendingContainer"
            );

        if (!container)
            return;

        container.innerHTML =
            articles
                .slice(0, 5)
                .map(
                    (
                        article,
                        index
                    ) => `
            <div
                class="trending-item"
                data-article='${encodeURIComponent(
                    JSON.stringify(
                        article
                    )
                )}'>

                <div class="trending-rank">
                    ${index + 1}
                </div>

                <div class="trending-content">

                    <h4>
                    ${Utils.truncateText(
                        article.title,
                        60
                    )}
                    </h4>

                    <span>
                    ${
                        article
                            .source
                            ?.name
                    }
                    •
                    ${Utils.formatRelativeTime(
                        article.publishedAt
                    )}
                    </span>

                </div>

            </div>
            `
                )
                .join("");
    };

    const renderSidebar = () => {

        renderBookmarksSidebar();

        const sources =
            [
                "BBC News",
                "CNN",
                "Reuters",
                "Al Jazeera",
                "TechCrunch",
                "Bloomberg",
                "ESPN",
                "The Guardian"
            ];

        const sourceBox =
            document.getElementById(
                "topSourcesContainer"
            );

        if (sourceBox) {

            sourceBox.innerHTML =
                sources
                    .map(
                        source => `
                <span
                    class="source-pill"
                    data-source="${source}">
                    ${source}
                </span>
                `
                    )
                    .join("");
        }

    };

    /* ==========================
       SHARE
    ========================== */

    const shareArticle = async (
        article,
        platform
    ) => {

        const url =
            encodeURIComponent(
                article.url
            );

        const text =
            encodeURIComponent(
                article.title
            );

        switch (platform) {

            case "copy":

                await Utils.copyToClipboard(
                    article.url
                );

                showToast(
                    "success",
                    "Link copied!"
                );

                break;

            case "twitter":

                window.open(
                    `https://twitter.com/intent/tweet?url=${url}&text=${text}`
                );

                break;

            case "whatsapp":

                window.open(
                    `https://wa.me/?text=${text}%20${url}`
                );

                break;

            case "facebook":

                window.open(
                    `https://facebook.com/sharer/sharer.php?u=${url}`
                );

                break;
        }
    };

    /* ==========================
       API KEY MODAL
    ========================== */

    const showApiKeyModal =
        () => {

        document
            .getElementById(
                "apiKeyModal"
            )
            ?.classList.add(
                "active"
            );
    };

    const hideApiKeyModal =
        () => {

        document
            .getElementById(
                "apiKeyModal"
            )
            ?.classList.remove(
                "active"
            );
    };

    /* ==========================
       TOASTS
    ========================== */

    const showToast = (
        type,
        message
    ) => {

        const container =
            document.getElementById(
                "toastContainer"
            );

        if (!container)
            return;

        const toast =
            document.createElement(
                "div"
            );

        toast.className =
            `toast ${type}`;

        toast.textContent =
            message;

        container.appendChild(
            toast
        );

        setTimeout(() => {

            toast.remove();

        }, 3000);
    };

    return {

        switchCategory,
        switchCountry,

        updateCategoryHeader,

        openArticleModal,
        closeArticleModal,

        toggleBookmark,
        isBookmarked,

        renderBookmarksSidebar,
        renderBookmarksPage,
        exportBookmarks,

        renderSidebar,
        renderTrending,

        shareArticle,

        showApiKeyModal,
        hideApiKeyModal,

        showToast
    };

})();