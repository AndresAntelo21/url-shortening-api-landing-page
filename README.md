# Shortly

A responsive URL shortening landing page built with React, Vite and Tailwind CSS for the Frontend Mentor challenge.

## Development

```sh
npm install
npm run dev
```

Links are shortened directly with the [is.gd API](https://is.gd/apishorteningreference.php), which supports cross-origin requests and requires no API key. The service applies rate limits and may reject certain URLs. Created links are stored in the browser's local storage.

Run `npm run build` and `npm run lint` to check the project. The built `dist` directory can be deployed to a static hosting service. Navigation items for pages outside the scope of the challenge lead to sections on the landing page.
