const NewsAPI = {

    getApiKey() {
        return localStorage.getItem("newshub_apikey") || "";
    },

    setApiKey(key) {
        localStorage.setItem("newshub_apikey", key);
    },

    fetchTopHeadlines(category = "general", country = "us", page = 1) {

        const countryMap = {
            pk: "Pakistan",
            in: "India",
            us: "United States",
            gb: "United Kingdom",
            au: "Australia",
            ca: "Canada",
            de: "Germany",
            fr: "France",
            sa: "Saudi Arabia",
            ae: "UAE",
            ng: "Nigeria",
            za: "South Africa"
        };

        return $.ajax({
            url: "https://newsapi.org/v2/everything",
            method: "GET",
            data: {
                apiKey: this.getApiKey(),
                q: countryMap[country] || country,
                language: "en",
                sortBy: "publishedAt",
                page: page,
                pageSize: 20
            }
        });

    },

    fetchEverything(query, sortBy = "publishedAt", from = "", page = 1) {

        return $.ajax({
            url: "https://newsapi.org/v2/everything",
            method: "GET",
            data: {
                apiKey: this.getApiKey(),
                q: query,
                language: "en",
                sortBy: sortBy,
                from: from,
                page: page,
                pageSize: 20
            }
        });

    },

    fetchBySource(sourceId) {

        return $.ajax({
            url: "https://newsapi.org/v2/top-headlines",
            method: "GET",
            data: {
                apiKey: this.getApiKey(),
                sources: sourceId
            }
        });

    },

    fetchSources() {

        return $.ajax({
            url: "https://newsapi.org/v2/sources",
            method: "GET",
            data: {
                apiKey: this.getApiKey(),
                language: "en"
            }
        });

    },

    getCachedData() {
        return null;
    },

    setCachedData() {},

    handleApiError(status) {

        switch (status) {

            case 401:
                return {
                    title: "Invalid API Key",
                    message: "Please check your NewsAPI key"
                };

            case 429:
                return {
                    title: "Rate Limit Reached",
                    message: "Too many requests"
                };

            default:
                return {
                    title: "Error",
                    message: "Something went wrong"
                };
        }
    },

    getFallbackData() {

        return [
            {
                title: "AI Tools Transform Modern Workflows",
                description: "Businesses are rapidly adopting AI-powered solutions.",
                url: "https://example.com/1",
                urlToImage: "https://picsum.photos/600/400?random=1",
                publishedAt: new Date().toISOString(),
                source: { name: "TechCrunch" },
                author: "John Smith",
                category: "technology"
            },
            {
                title: "Global Markets Close Higher",
                description: "Investors responded positively to economic data.",
                url: "https://example.com/2",
                urlToImage: "https://picsum.photos/600/400?random=2",
                publishedAt: new Date().toISOString(),
                source: { name: "Reuters" },
                author: "David Lee",
                category: "business"
            },
            {
                title: "National Team Wins Championship",
                description: "Historic victory secured in final match.",
                url: "https://example.com/3",
                urlToImage: "https://picsum.photos/600/400?random=3",
                publishedAt: new Date().toISOString(),
                source: { name: "ESPN" },
                author: "James Wilson",
                category: "sports"
            }
        ];

    }

};