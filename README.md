# Daily News Hub

A lightweight news dashboard built with only HTML, CSS, and JavaScript, using jQuery for AJAX.

## Features

- Live news powered by NewsAPI.org
- Category navigation and country filters
- Hero slideshow and breaking news ticker
- Responsive grid/list article views
- Bookmark system with localStorage persistence
- Search with sort and date filters
- Article detail modal with share options
- Dark/light theme and glassmorphism UI
- Demo fallback content when API cannot load
- Toast notifications and smooth animations

## Project Structure

```
Daily News Hub/
├── index.html
├── css/
│   ├── style.css
│   └── responsive.css
├── js/
│   ├── app.js
│   ├── api.js
│   ├── news.js
│   ├── ui.js
│   └── utils.js
└── README.md
```

## Setup

1. Open `index.html` in your browser.
2. Enter your NewsAPI API key when prompted.
3. If you do not have a key, register at https://newsapi.org/register.

## Notes

- The app saves your API key, theme, view mode, and bookmarks in `localStorage`.
- If the API fails, the app shows fallback demo articles.
- Search results and filters use correct NewsAPI endpoints.
