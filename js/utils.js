/* ==========================================
UTILS.JS
Daily News Hub
========================================== */

const Utils = (() => {

    const formatRelativeTime = (dateStr) => {
        if (!dateStr) return "Unknown";

        if (typeof moment !== "undefined") {
            return moment(dateStr).fromNow();
        }

        const date = new Date(dateStr);
        const now = new Date();

        const diff = Math.floor((now - date) / 1000);

        const mins = Math.floor(diff / 60);
        const hours = Math.floor(mins / 60);
        const days = Math.floor(hours / 24);

        if (mins < 60) return `${mins} min ago`;
        if (hours < 24) return `${hours} hours ago`;

        return `${days} days ago`;
    };

    const formatDate = (dateStr) => {

        if (!dateStr) return "-";

        const date = new Date(dateStr);

        return date.toLocaleDateString("en-US", {
            year: "numeric",
            month: "short",
            day: "numeric"
        });

    };

    const formatNumber = (num) => {

        if (!num) return "0";

        if (num >= 1000000) {
            return (num / 1000000).toFixed(1) + "M";
        }

        if (num >= 1000) {
            return (num / 1000).toFixed(1) + "K";
        }

        return num.toString();
    };

    const calculateReadingTime = (text = "") => {

        const words = text.trim().split(/\s+/).length;

        return Math.max(1, Math.ceil(words / 200));
    };

    const truncateText = (text = "", maxLength = 120) => {

        if (text.length <= maxLength) {
            return text;
        }

        return text.substring(0, maxLength) + "...";
    };

    const debounce = (func, delay = 500) => {

        let timeout;

        return (...args) => {

            clearTimeout(timeout);

            timeout = setTimeout(() => {
                func.apply(null, args);
            }, delay);
        };
    };

    const copyToClipboard = async (text) => {

        try {

            await navigator.clipboard.writeText(text);

            return true;

        } catch (error) {

            const textarea =
                document.createElement("textarea");

            textarea.value = text;

            document.body.appendChild(textarea);

            textarea.select();

            document.execCommand("copy");

            document.body.removeChild(textarea);

            return true;
        }
    };

    const sanitizeHTML = (str = "") => {

        const div = document.createElement("div");

        div.textContent = str;

        return div.textContent;
    };

    const getDateRange = (filter) => {

        const now = new Date();

        const to = now.toISOString();

        let fromDate = new Date();

        switch (filter) {

            case "24h":
                fromDate.setDate(now.getDate() - 1);
                break;

            case "week":
                fromDate.setDate(now.getDate() - 7);
                break;

            case "month":
                fromDate.setDate(now.getDate() - 30);
                break;

            default:
                fromDate.setDate(now.getDate() - 1);
        }

        return {
            from: fromDate.toISOString(),
            to
        };
    };

    const generateCacheKey = (params = {}) => {

        const category =
            params.category || "general";

        const country =
            params.country || "us";

        const query =
            params.query || "";

        const page =
            params.page || 1;

        return `newshub_cache_${category}_${country}_${query}_${page}`;
    };

    const isValidUrl = (str) => {

        try {

            new URL(str);

            return true;

        } catch {

            return false;
        }
    };

    const getReadableCategory = (slug = "") => {

        const categories = {

            general: "General",
            technology: "Technology",
            business: "Business",
            sports: "Sports",
            health: "Health",
            entertainment: "Entertainment",
            science: "Science"

        };

        return categories[slug] || "General";
    };

    const createElement = (
        tag,
        className = "",
        text = ""
    ) => {

        const element =
            document.createElement(tag);

        if (className) {
            element.className = className;
        }

        if (text) {
            element.textContent = text;
        }

        return element;
    };

    const lazyLoadImages = () => {

        const images =
            document.querySelectorAll(
                "img[data-src]"
            );

        const observer =
            new IntersectionObserver(
                (entries, observerRef) => {

                    entries.forEach(entry => {

                        if (entry.isIntersecting) {

                            const image =
                                entry.target;

                            image.src =
                                image.dataset.src;

                            image.removeAttribute(
                                "data-src"
                            );

                            observerRef.unobserve(
                                image
                            );
                        }
                    });

                },
                {
                    threshold: 0.1
                }
            );

        images.forEach(img =>
            observer.observe(img)
        );
    };

    const smoothScrollTop = () => {

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    };

    const downloadJSON = (
        data,
        filename = "bookmarks.json"
    ) => {

        const blob = new Blob(
            [
                JSON.stringify(
                    data,
                    null,
                    2
                )
            ],
            {
                type:
                    "application/json"
            }
        );

        const url =
            URL.createObjectURL(blob);

        const a =
            document.createElement("a");

        a.href = url;

        a.download = filename;

        document.body.appendChild(a);

        a.click();

        document.body.removeChild(a);

        URL.revokeObjectURL(url);
    };

    const storage = {

        set(key, value) {

            localStorage.setItem(
                key,
                JSON.stringify(value)
            );
        },

        get(key, fallback = null) {

            const data =
                localStorage.getItem(key);

            if (!data) {
                return fallback;
            }

            try {

                return JSON.parse(data);

            } catch {

                return fallback;
            }
        },

        remove(key) {

            localStorage.removeItem(key);
        }
    };

    return {

        formatRelativeTime,
        formatDate,
        formatNumber,

        calculateReadingTime,

        truncateText,

        debounce,

        copyToClipboard,

        sanitizeHTML,

        getDateRange,

        generateCacheKey,

        isValidUrl,

        getReadableCategory,

        createElement,

        lazyLoadImages,

        smoothScrollTop,

        downloadJSON,

        storage

    };

})();