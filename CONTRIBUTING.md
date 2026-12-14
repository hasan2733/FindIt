# Contributing to FindIt

Thanks for helping! FindIt is a static site — there is no build step.

## Run it locally

```bash
python -m http.server 8000
```

Then open http://localhost:8000 in your browser.

## How data works

- All data lives in the browser's `localStorage` under the `findit_` keys
  (see `js/data.js`). There is no backend and no real account system.
- Demo accounts are listed in the README.

## Making a change

1. Fork the repo and create a branch for your change.
2. Claim an issue by commenting on it before you start, so work is not duplicated.
3. Keep changes small and focused; match the existing page styling.
4. Test by running the site locally and checking the page you changed
   (and the home page) on a narrow/mobile width too.
5. Open a pull request describing what changed and how you tested it.
   Add screenshots if the UI changed.
