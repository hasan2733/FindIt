<p align="center">
  <img src="docs/banner.svg" alt="FindIt — Smart Lost and Found Platform" width="100%">
</p>

<p align="center">
  <strong>Lost something? Found something? Let's get it back to its owner.</strong>
</p>

<p align="center">
  <a href="https://hasan2733.github.io/FindIt/"><img src="https://img.shields.io/badge/Live%20Demo-Open%20FindIt-0f766e?style=for-the-badge" alt="Open the live FindIt demo"></a>
  <img src="https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white" alt="HTML5">
  <img src="https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white" alt="CSS3">
  <img src="https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black" alt="JavaScript">
  <img src="https://img.shields.io/badge/GitHub%20Pages-Live-222222?style=for-the-badge&logo=githubpages&logoColor=white" alt="GitHub Pages">
</p>

<p align="center">
  <img src="images/ai-generated-findit-illustration.svg" alt="AI-generated FindIt illustration — not a real screenshot" width="88%">
</p>

<p align="center"><em>AI-generated illustration — not a real screenshot.</em></p>

---

## ✨ Overview

**FindIt** is a premium front-end demo of a campus and community lost-and-found platform. It helps people report lost or found items, explore listings, discover possible matches, verify ownership, and coordinate a safe return.

> **Live demo:** https://hasan2733.github.io/FindIt/

## 📸 Screenshots

![FindIt home page](docs/screenshots/home.png)

*Home — search for lost and found items, browse categories, and see recent listings.*

![FindIt explore page](docs/screenshots/explore.png)

*Explore — browse and filter lost and found listings.*

![FindIt report item form](docs/screenshots/report.png)

*Report an item — describe what happened, where, and how the owner can verify it.*

## 🚀 Highlights

- 🏠 **Home** — search, categories, recent lost/found items, active locations, and returned-item stories
- 🔎 **Explore** — browse and filter lost and found listings
- 📝 **Report** — submit a lost or found item with useful details
- 🎯 **Smart matching demo** — compares category, color, location, date, and description keywords; matches scoring **40% or higher** are flagged as potential matches
- ✅ **Ownership verification** — claimants answer questions about the item's brand and unique features
- 📊 **Dashboard** — activity overview with a reset-demo-data option
- 🤝 **Safe Exchange** — guidance for completing the return safely
- 👤 **About the Author** — project author profile and links
- 📱 **Responsive UI** — consistent navigation, cards, buttons, logo, and favicon across all pages

## 🧭 Pages

| Page | Purpose | Live link |
| --- | --- | --- |
| Home | Discover items, categories, locations, and success stories | [Open](https://hasan2733.github.io/FindIt/) |
| Explore | Browse and filter lost/found listings | [Open](https://hasan2733.github.io/FindIt/explore.html) |
| Report | Report a lost or found item | [Open](https://hasan2733.github.io/FindIt/report.html) |
| Item Details | Review an item, match score, and claim flow | [Open](https://hasan2733.github.io/FindIt/details.html) |
| Dashboard | View demo activity and reset demo data | [Open](https://hasan2733.github.io/FindIt/dashboard.html) |
| Safe Exchange | Follow safe meetup and return guidance | [Open](https://hasan2733.github.io/FindIt/safe-exchange.html) |
| About the Author | Meet the author behind FindIt | [Open](https://hasan2733.github.io/FindIt/about-author.html) |

## 🔄 How It Works

1. **Report** — post details about an item you lost or found.
2. **Find matches** — FindIt compares item details and highlights potential matches.
3. **Verify ownership** — the claimant answers verification questions.
4. **Return safely** — connect and complete the exchange using the Safe Exchange guidance.

Browsing and searching are available without signing in. Reporting an item uses the demo account flow.

## 🧪 Demo Accounts

Use any of these sample accounts in the demo:

| Email | Password | Name |
| --- | --- | --- |
| john@campus.edu | password | John Doe |
| jane@campus.edu | password | Jane Smith |
| ali@campus.edu | password | Ali Khan |
| sara@campus.edu | password | Sara Lee |
| sarah@campus.edu | password | Sarah Khan |
| olivia@campus.edu | password | Olivia Smith |

## ⚠️ Demo Data & Limitations

FindIt is currently a **front-end prototype**, not a production full-stack service.

- There is no real backend, database, authentication server, or API integration yet.
- Demo users, items, claims, and activity are simulated in the browser with `localStorage`.
- Data is not shared across devices or browsers and may disappear when browser storage is cleared.
- Do not enter real passwords or sensitive personal information into the demo.

## 🛠️ Tech Stack

- HTML5
- CSS3
- JavaScript
- Browser `localStorage`
- GitHub Pages

## ▶️ Run Locally

Clone the repository:

```bash
git clone https://github.com/hasan2733/FindIt.git
cd FindIt
```

Start a local static server:

```bash
python -m http.server 8000
```

Then open:

```text
http://localhost:8000
```

You can also open `index.html` directly in a browser, although a local server gives the most reliable demo experience.

## 🗂️ Project Structure

```text
FindIt/
├── assets/
│   ├── favicon.svg
│   └── logo.svg
├── css/
│   └── style.css
├── docs/
│   └── banner.svg
├── images/
│   ├── ai-generated-findit-illustration.svg
│   └── demo item visuals
├── js/
│   ├── app.js
│   ├── dashboard.js
│   ├── data.js
│   ├── details.js
│   ├── explore.js
│   ├── index.js
│   ├── report.js
│   └── safe-exchange.js
├── about-author.html
├── dashboard.html
├── details.html
├── explore.html
├── index.html
├── report.html
├── safe-exchange.html
├── site.webmanifest
└── README.md
```

## 🌱 Future Direction

A production version could add:

- Real authentication and authorization
- Server-side database and API endpoints
- Real image uploads and storage
- Admin moderation
- Notifications for new matches and claims
- Stronger location and identity verification

## 👨‍💻 Author

**Abid Hasan** — fourth-year CSE student at Southeast University, building practical software and open-source tools.

I also write practical web-development notes on my tech blog, [LearnWithAbid](https://learnwithabid.tech), including [CSS Animations: Making Web Pages Alive](https://learnwithabid.tech/posts/css-animations.html), on the kind of front-end polish used in FindIt's interface.

- Portfolio: https://abidhasan27.me
- GitHub: https://github.com/hasan2733
- LinkedIn: https://www.linkedin.com/in/abidhasan720
- About the Author page: https://hasan2733.github.io/FindIt/about-author.html

## 📄 License

This project is licensed under the [MIT License](LICENSE).
