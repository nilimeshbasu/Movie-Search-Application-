# Cineflix — Movie Search Application

A Netflix-inspired React + Vite movie and series search web application powered by the **OMDb API**, featuring debounced search, pagination, full movie details with ratings breakdown, and `localStorage`-backed favorites (**My List**).

**Live Demo:** https://moviesearchapplication.vercel.app/  
**Repository:** https://github.com/nilimeshbasu/Movie-Search-Application-

---

## Features

- **Debounced Movie Search & Filtering:** Search titles with request debouncing and filter by format (`movie`, `series`, `episode`) or release year.
- **Pagination:** Navigate cleanly across multi-page OMDb search results.
- **Movie Details & Ratings:** View full plot, runtime, genre, director, cast, IMDb rating, and source rating breakdowns.
- **Favorites (`My List`):** Add or remove favorite titles and persist selections in `localStorage`.
- **Netflix-Inspired Dark UI:** Sticky navigation bar, featured match hero banner, hoverable poster grid, and detail modal.

---

## Tech Stack

- **Frontend:** React, JavaScript (ES6+), CSS3
- **Build Tool:** Vite
- **API:** OMDb REST API (`https://www.omdbapi.com/`)
- **Storage:** Browser `localStorage`
- **Deployment:** Vercel

---

## Getting Started

### Prerequisites

- Node.js (v18 or higher recommended)
- npm

### Installation & Local Development

1. **Clone the repository:**
   ```bash
   git clone [https://github.com/nilimeshbasu/Movie-Search-Application-.git](https://github.com/nilimeshbasu/Movie-Search-Application-.git)
   cd Movie-Search-Application-