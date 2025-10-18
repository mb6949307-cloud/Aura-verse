

# Anime Verse: Anime Canon & Watch Order Guide

**Official Website: [https://aurasync.world](https://aurasync.world)**

Anime Verse is a modern anime guide app that helps fans explore anime canon episodes, filler guides, and watch orders — all styled with each anime’s unique aura and theme. This project is built with React, TypeScript, and Vite, and uses the Gemini API to generate its content.

## Features

-   **AI-Powered Guides**: Get detailed, AI-generated watch orders, story arcs, and episode lists for any anime.
-   **Immersive Theming**: Each anime has a unique "aura" that dynamically styles the entire UI, complete with custom particle effects and ambient sound.
-   **Rich Content**: Includes fan ratings, key characters, iconic quotes, studio info, and more.
-   **User Ratings & Comments**: A full-featured community section where logged-in users can rate series and post comments.
-   **Donghua Support**: Full support for Chinese animation (donghua), including details on source material like manhua and web novels.
-   **Upcoming Releases Section**: Stay updated with a curated list of highly anticipated upcoming anime and donghua.
-   **Manga Integration**: Provides information on where to continue in the manga after the anime, along with a link to read on Manga Plus.
-   **Torrent Links**: Fetches batch and individual episode torrents for easy access.
-   **User Accounts & Fan Edits**: A full login system where users can view (and admins can post) fan-made video edits.
-   **AI Assistant**: Chat with a Gemini-powered assistant to ask questions about the anime you're viewing or get general recommendations.
-   **Offline Caching**: Previously viewed guides are cached for offline access.
-   **PWA Ready**: Installable on mobile and desktop for a native app-like experience.

---

## Local Development

To run Anime Verse on your local machine, follow these steps.

### Prerequisites

-   [Node.js](https://nodejs.org/) (v18.x or newer)
-   [npm](https://www.npmjs.com/), [yarn](https://yarnpkg.com/), or [pnpm](https://pnpm.io/)

### Setup

1.  **Clone the repository:**
    ```bash
    git clone <your-repo-url>
    cd animeverse
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```

3.  **Set up environment variables:**
    -   Create a file named `.env` in the root directory.
    -   Add your Gemini API key to this file:
        ```
        VITE_GEMINI_API_KEY=YOUR_API_KEY_HERE
        ```

4.  **Run the development server:**
    ```bash
    npm run dev
    ```
    The application will be available at `http://localhost:5173`.

---

## Deployment to Netlify

Deploying Anime Verse to Netlify is a straightforward process.

### Prerequisites

-   Your project code pushed to a Git provider (e.g., GitHub, GitLab, Bitbucket).
-   A [Netlify](https://www.netlify.com/) account.

### Steps

1.  **Log in to Netlify:**
    -   Go to your Netlify dashboard.

2.  **Create a New Site:**
    -   Click on "Add new site" -> "Import an existing project".
    -   Connect to your Git provider and select the repository for Anime Verse.

3.  **Configure Build Settings:**
    -   Netlify will likely auto-detect that this is a Vite project. The settings should be:
        -   **Build command:** `npm run build`
        -   **Publish directory:** `dist`
    -   This project includes a `netlify.toml` file which pre-configures these settings for you, so you shouldn't need to change anything.

4.  **Add Environment Variable:**
    -   This is the most important step. The app needs your Gemini API key to function.
    -   Go to your site's settings in Netlify: `Site configuration` -> `Build & deploy` -> `Environment`.
    -   Click "Edit variables" and add a new variable:
        -   **Key:** `VITE_GEMINI_API_KEY`
        -   **Value:** `YOUR_API_KEY_HERE` (Paste your actual Gemini API key).
    -   Click "Save".

5.  **Deploy the Site:**
    -   Click the "Deploy site" button (or trigger a new deploy from the "Deploys" tab).
    -   Netlify will build your project and deploy it. Once the deployment is complete, your site will be live!

The `netlify.toml` file in the root of the project includes the necessary redirect rule to handle client-side routing, so all your app's pages will work correctly.
