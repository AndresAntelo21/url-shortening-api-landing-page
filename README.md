# Shortly — URL shortening landing page

A responsive solution to the [Frontend Mentor URL shortening challenge](https://www.frontendmentor.io/challenges/url-shortening-api-landing-page-2ce3ob-G), built with React, Vite, Tailwind CSS and JavaScript.

![Shortly landing page with its link shortening form](public/images/screenshot.webp)

- [Live site](https://url-shortening-api-landing-page-tau.vercel.app/)
- [Repository](https://github.com/AndresAntelo21/url-shortening-api-landing-page)

## Features

- Validates HTTP and HTTPS URLs and provides loading and error feedback.
- Shortens links and saves the results in local storage across refreshes.
- Copies a shortened link to the clipboard with one click.
- Adapts the layout and navigation to different screen sizes.
- Provides labels and announced feedback for the form and results.

## API and deployment

On Vercel, a serverless function sends a form-encoded request to [Clean URI](https://cleanuri.com/docs) and validates the returned URL. Clean URI did not respond during development, so if it is unavailable the client falls back to [is.gd](https://is.gd/apishorteningreference.php). API limits and availability depend on the providers. GitHub Pages and the Vite development server serve static files only, so they use the fallback directly.

## Run locally

```sh
npm install
npm run dev
```

Use `npm test`, `npm run lint`, and `npm run build` for checks. To exercise the Clean URI serverless function locally, use a Vercel development environment; the regular Vite server does not run it.

## Implementation notes

The API boundary handles timeouts, service errors, URL encoding, and response validation separately from the UI. Local storage keeps the link history between visits, while the Clipboard API provides copy feedback. If browser storage or clipboard permissions are unavailable, the interface remains usable and reports copy errors.

A useful next step is to add automated browser tests for keyboard navigation, mobile layout, and the complete copy and persistence flow. Clean URI's production behavior should also be checked again when the service is reachable.
