# Contributing to FindIt

Thanks for helping out! FindIt is a frontend-only demo — no build step and no backend — so getting started is quick.

## 1. Fork and clone

1. Click **Fork** on the [FindIt repo](https://github.com/hasan2733/FindIt) to create your own copy.
2. Clone your fork:
   ```bash
   git clone https://github.com/<your-username>/FindIt.git
   cd FindIt
   ```
3. Create a branch for your change:
   ```bash
   git checkout -b my-fix
   ```

## 2. Run the app locally

```bash
python -m http.server 8000
```

Then open http://localhost:8000 in your browser. (You can also just open `index.html` directly.)

## 3. Try it with a demo account

Demo accounts are listed in the **Demo Login Credentials** table in the [README](README.md). For example, log in with `john@campus.edu` and the password `password` — every demo account uses that same password.

## 4. How data works

There is no backend or database: everything is stored in your browser's `localStorage`. The keys are defined in `js/data.js`:

- `findit_users`, `findit_items`, `findit_claims`
- `findit_current_user`, `findit_data_version`
- `findit_safe_exchanges`, `findit_suspicious_reports`

That means your data stays on your own machine, is not shared across devices, and disappears if browser storage is cleared.

## 5. Open a pull request

1. Commit your change and push it to your fork:
   ```bash
   git add .
   git commit -m "Describe your change"
   git push origin my-fix
   ```
2. On GitHub, open a pull request from your branch to `hasan2733/FindIt` (`main`) and describe what you changed and why.

Small, focused pull requests are easiest to review. If you are unsure about something, open an issue first and ask.
