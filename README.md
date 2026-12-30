# DeutschVision

DeutschVision is a React and Tailwind learning app for discovering German words from the objects around you. The camera waits for the learner to tap Capture objects, then Florence-2 dense-region captions and OWLv2 scan the full frame for multiple visible objects. Results show each English and German noun, article, pronunciation, and plural where available. Photo uploads, speech playback, searchable vocabulary, saved words, a daily word, categories, and a quick quiz are also included.

## Run it locally

1. Install Node.js 20 or newer.
2. Run `npm install`.
3. The browser downloads the on-device recognition models on first use. A server-side OpenAI key is optional and is only used if the local models cannot return a German noun with a reliable article.
4. Run `npm run dev` and open `http://localhost:4173`.

For a quick local preview without installing project packages, run `node preview-server.js` and open `http://localhost:4173`. The browser needs internet access for the preview's React/Babel assets and first-use downloads of OWLv2, Florence-2 image understanding, and the English-to-German model. The local server enables cross-origin isolation so compatible browsers can use multiple CPU threads for inference.

The API key is read by the Express server and never sent to the browser. Set `OPENAI_VISION_MODEL` to change the server-side vision model. Camera access works on localhost and on HTTPS sites; uploaded JPEG, PNG, and WebP photos are also supported.

## Production

Run `npm run build`, then start the server with `npm start`. The server serves the compiled app and the protected `/api/identify` route from the same origin.

## Vercel

The repository includes `vercel.json` and a serverless `api/identify.js` route. Run `npm install`, then `npx vercel login` and `npx vercel --prod` from this folder. Vercel builds the Vite app into `dist`. The on-device models do not need a server key; if you want the optional vision fallback, add `OPENAI_API_KEY` in the Vercel project's Environment Variables and redeploy. Never commit `.env`.

## Notes

- Saved words are stored in the current browser's local storage.
- The sign-up and login screen supports up to two local demo profiles. Each profile has its own saved-word collection. Profiles are stored in this browser only and do not sync between devices.
- Pronunciation uses the browser's German text-to-speech voice when available.
- After a learner taps Capture objects, the app uses Florence-2 dense-region captions and OWLv2 to find multiple visible objects. It searches the vocabulary library for familiar nouns and uses an on-device English-to-German model for unfamiliar objects. Vague descriptions such as “white object” are rejected rather than translated into made-up learning results.
- OWLv2 supplements the dense-region captions so known objects across the frame can be returned together instead of choosing just one highest-scoring label.
- On-device models are downloaded from Hugging Face and cached by the browser. The first open-world scan can take a while and uses more bandwidth than a library match. A valid `OPENAI_API_KEY` is an optional server fallback if the local models fail to return a reliable translation and article.
- If the vision service is not configured or an image is unclear, the app shows an actionable message instead of inventing a result.
