/* ==========================================
APP.JS
Daily News Hub
========================================== */

const App = {

    state: {
        apiKey: "",
        category: "general",
        country: "us",
        query: "",
        page: 1,
        theme: "dark-mode",
        viewMode: "grid",
        bookmarks: []
    },

    currentArticles: [],

    /* ==========================
       INIT
    ========================== */

    init() {

        this.loadSettings();

        this.bindEvents();

        UI.renderSidebar();

        const apiKey =
            NewsAPI.getApiKey();

        if (!apiKey) {

            UI.showApiKeyModal();

            this.loadFallback();

            return;
        }

        this.fetchNews();

        this.setupVisibilityAPI();
    },

    /* ==========================
       SETTINGS
    ========================== */

    loadSettings() {

        this.state.theme =
            localStorage.getItem(
                "newshub_theme"
            ) || "dark-mode";

        document.body.className =
            this.state.theme;

        this.state.viewMode =
            localStorage.getItem(
                "newshub_view"
            ) || "grid";

        if (
            this.state.viewMode ===
            "list"
        ) {

            document
                .getElementById(
                    "listViewBtn"
                )
                ?.classList.add(
                    "active"
                );

            document
                .getElementById(
                    "gridViewBtn"
                )
                ?.classList.remove(
                    "active"
                );
        }
    },

    /* ==========================
       FETCH NEWS
    ========================== */

    fetchNews(
        append = false
    ) {

        NewsModule.renderSkeletons(
            6
        );

        NewsAPI
            .fetchTopHeadlines(
                this.state.category,
                this.state.country,
                this.state.page
            )

            .done(response => {

                const articles =
                    response.articles || [];

                this.currentArticles =
                    append
                        ? [
                            ...this.currentArticles,
                            ...articles
                        ]
                        : articles;

                this.renderArticles(
                    articles,
                    append
                );

                NewsModule.renderHeroSlideshow(
                    this.currentArticles
                );

                NewsModule.renderBreakingTicker(
                    this.currentArticles
                );

                UI.renderTrending(
                    this.currentArticles
                );

                NewsModule.updateResultsCount(
                    response.totalResults || 0,
                    this.currentArticles.length
                );

            })

            .fail(error => {

                UI.showToast(
                    "warning",
                    "Loading failed — showing demo data"
                );

                this.loadFallback();
            });
    },

    /* ==========================
       SEARCH
    ========================== */

    searchNews() {

        const input =
            document.getElementById(
                "searchInput"
            );

        const query =
            input.value.trim();

        if (!query) return;

        this.state.query =
            query;

        const sortBy =
            document.querySelector(
                'input[name="sortBy"]:checked'
            )?.value ||
            "relevancy";

        const filter =
            document.getElementById(
                "dateFilter"
            ).value;

        const range =
            Utils.getDateRange(
                filter
            );

        NewsModule.renderSkeletons(
            6
        );

        NewsAPI
            .fetchEverything(
                query,
                sortBy,
                range.from,
                1
            )

            .done(response => {

                this.currentArticles =
                    response.articles || [];

                this.renderArticles(
                    this.currentArticles
                );

                NewsModule.updateResultsCount(
                    response.totalResults,
                    this.currentArticles.length
                );

                document.getElementById(
                    "searchResultsHeader"
                ).innerHTML =
                    `
                <h2>
                Results for:
                "${query}"
                </h2>
                `;

            })

            .fail(() => {

                UI.showToast(
                    "error",
                    "Search failed"
                );
            });
    },

    /* ==========================
       RENDER ARTICLES
    ========================== */

    renderArticles(
        articles,
        append = false
    ) {

        if (
            this.state.viewMode ===
            "list"
        ) {

            NewsModule.renderArticleList(
                articles,
                append
            );

        } else {

            NewsModule.renderArticleGrid(
                articles,
                append
            );
        }
    },

    /* ==========================
       FALLBACK
    ========================== */

    loadFallback() {

        const data =
            NewsAPI.getFallbackData(
                this.state.category
            );

        this.currentArticles =
            data;

        this.renderArticles(
            data
        );

        NewsModule.renderHeroSlideshow(
            data
        );

        NewsModule.renderBreakingTicker(
            data
        );

        UI.renderTrending(
            data
        );

        NewsModule.updateResultsCount(
            data.length,
            data.length
        );
    },

    /* ==========================
       THEME
    ========================== */

    toggleTheme() {

        if (
            document.body.classList.contains(
                "dark-mode"
            )
        ) {

            document.body.classList.remove(
                "dark-mode"
            );

            document.body.classList.add(
                "light-mode"
            );

            localStorage.setItem(
                "newshub_theme",
                "light-mode"
            );

        } else {

            document.body.classList.remove(
                "light-mode"
            );

            document.body.classList.add(
                "dark-mode"
            );

            localStorage.setItem(
                "newshub_theme",
                "dark-mode"
            );
        }
    },

    /* ==========================
       EVENTS
    ========================== */

    bindEvents() {

        /* Theme */

        document
            .getElementById(
                "themeToggleBtn"
            )
            ?.addEventListener(
                "click",
                () =>
                    this.toggleTheme()
            );

        /* Categories */

        document
            .querySelectorAll(
                ".category-pill"
            )
            .forEach(btn => {

                btn.addEventListener(
                    "click",
                    () => {

                        UI.switchCategory(
                            btn.dataset
                                .category
                        );
                    }
                );
            });

        /* Country */

        document
            .getElementById(
                "countrySelector"
            )
            ?.addEventListener(
                "change",
                e => {

                    UI.switchCountry(
                        e.target.value,
                        e.target.options[
                            e.target
                                .selectedIndex
                        ].text
                    );
                }
            );

        /* Search */

        document
            .getElementById(
                "searchBtn"
            )
            ?.addEventListener(
                "click",
                () =>
                    this.searchNews()
            );

        document
            .getElementById(
                "searchInput"
            )
            ?.addEventListener(
                "input",
                Utils.debounce(
                    () =>
                        this.searchNews(),
                    500
                )
            );

        /* Load More */

        document
            .getElementById(
                "loadMoreBtn"
            )
            ?.addEventListener(
                "click",
                () =>
                    NewsModule.loadMoreNews()
            );

        /* View Mode */

        document
            .getElementById(
                "gridViewBtn"
            )
            ?.addEventListener(
                "click",
                () => {

                    this.state.viewMode =
                        "grid";

                    localStorage.setItem(
                        "newshub_view",
                        "grid"
                    );

                    this.renderArticles(
                        this.currentArticles
                    );
                }
            );

        document
            .getElementById(
                "listViewBtn"
            )
            ?.addEventListener(
                "click",
                () => {

                    this.state.viewMode =
                        "list";

                    localStorage.setItem(
                        "newshub_view",
                        "list"
                    );

                    this.renderArticles(
                        this.currentArticles
                    );
                }
            );

        /* Modal Close */

        document
            .getElementById(
                "closeArticleModal"
            )
            ?.addEventListener(
                "click",
                UI.closeArticleModal
            );

        document
            .getElementById(
                "articleModal"
            )
            ?.addEventListener(
                "click",
                e => {

                    if (
                        e.target.id ===
                        "articleModal"
                    ) {
                        UI.closeArticleModal();
                    }
                }
            );

        /* Back To Top */

        window.addEventListener(
            "scroll",
            () => {

                const btn =
                    document.getElementById(
                        "backToTopBtn"
                    );

                if (
                    window.scrollY >
                    300
                ) {

                    btn?.classList.add(
                        "show"
                    );

                } else {

                    btn?.classList.remove(
                        "show"
                    );
                }
            }
        );

        document
            .getElementById(
                "backToTopBtn"
            )
            ?.addEventListener(
                "click",
                Utils.smoothScrollTop
            );

        /* Keyboard */

        document.addEventListener(
            "keydown",
            e => {

                if (
                    e.key === "Escape"
                ) {

                    UI.closeArticleModal();

                    document
                        .getElementById(
                            "searchPanel"
                        )
                        ?.classList.remove(
                            "active"
                        );
                }

                if (
                    e.key === "/"
                ) {

                    e.preventDefault();

                    document
                        .getElementById(
                            "searchInput"
                        )
                        ?.focus();
                }
            }
        );

        /* Event Delegation */

        document.addEventListener(
            "click",
            e => {

                const title =
                    e.target.closest(
                        ".article-title"
                    );

                if (title) {

                    const article =
                        JSON.parse(
                            decodeURIComponent(
                                title.dataset
                                    .article
                            )
                        );

                    UI.openArticleModal(
                        article
                    );
                }

                const bookmark =
                    e.target.closest(
                        ".bookmark-btn"
                    );

                if (
                    bookmark
                ) {

                    const article =
                        this.currentArticles.find(
                            item =>
                                item.url ===
                                bookmark.dataset
                                    .bookmark
                        );

                    if (
                        article
                    ) {

                        UI.toggleBookmark(
                            article
                        );
                    }
                }

                const remove =
                    e.target.closest(
                        "[data-remove]"
                    );

                if (
                    remove
                ) {

                    const url =
                        remove.dataset
                            .remove;

                    const article =
                        UI
                        .renderBookmarksSidebar;

                    let bookmarks =
                        Utils.storage.get(
                            "newshub_bookmarks",
                            []
                        );

                    bookmarks =
                        bookmarks.filter(
                            item =>
                                item.url !==
                                url
                        );

                    Utils.storage.set(
                        "newshub_bookmarks",
                        bookmarks
                    );

                    UI.renderBookmarksSidebar();
                }
            }
        );

        /* API KEY SAVE */

        document
            .getElementById(
                "saveApiKeyBtn"
            )
            ?.addEventListener(
                "click",
                () => {

                    const key =
                        document
                        .getElementById(
                            "apiKeyInput"
                        )
                        .value.trim();

                    if (
                        !key
                    ) return;

                    NewsAPI.setApiKey(
                        key
                    );

                    UI.hideApiKeyModal();

                    UI.showToast(
                        "success",
                        "API key saved"
                    );

                    this.fetchNews();
                }
            );

        document
            .getElementById(
                "changeApiKeyBtn"
            )
            ?.addEventListener(
                "click",
                () =>
                    UI.showApiKeyModal()
            );
    },

    /* ==========================
       PAGE VISIBILITY
    ========================== */

    setupVisibilityAPI() {

        document.addEventListener(
            "visibilitychange",
            () => {

                if (
                    document.hidden
                ) {

                    NewsModule.stopSlideshow();

                } else {

                    NewsModule.startSlideshow();
                }
            }
        );
    }

};

/* ==========================
START APP
========================== */

document.addEventListener(
    "DOMContentLoaded",
    () => {

        App.init();
    }
);