# WhatsToday

Swipe through tech news, one story per screen.

## Run the app

Scan the QR code with Expo Go:

```powershell
cd app; npm install; npx expo start
```

## The news feed

A GitHub Action rebuilds it every hour and publishes it to
<https://fortunatefogy.github.io/WhatsToday/feed.json>.

AI summaries need a free [Gemini key](https://aistudio.google.com/apikey), stored as a repository secret:

```powershell
gh secret set GEMINI_API_KEY -R fortunatefogy/WhatsToday
```

To build the feed on your own PC: `cd feed; npm install; npm run build; npm run serve`, then set
`EXPO_PUBLIC_FEED_URL` in `app/.env`.

Story titles, excerpts and images belong to their publishers. Each card links to the original.
