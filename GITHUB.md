# Upload BeforeYouPost to GitHub

Follow these steps in a terminal (PowerShell or Command Prompt). You need [Git](https://git-scm.com/download/win) installed.

## 1. Open the project folder in a terminal

```powershell
cd "C:\Users\Miste\Documents\BeforeYouPost"
```

## 2. Initialize Git and make the first commit

```powershell
git init
git add .
git commit -m "Initial commit: BeforeYouPost extension"
```

## 3. Create a new repo on GitHub

1. Go to [github.com](https://github.com) and sign in.
2. Click **+** (top right) → **New repository**.
3. **Repository name:** `BeforeYouPost` (or any name you like).
4. **Description:** optional, e.g. "Browser extension that warns before posting angry or regrettable messages."
5. Choose **Public**.
6. **Do not** check "Add a README" (you already have one).
7. Click **Create repository**.

## 4. Connect your folder to GitHub and push

GitHub will show commands; use these (replace `YOUR_USERNAME` with your GitHub username):

```powershell
git remote add origin https://github.com/YOUR_USERNAME/BeforeYouPost.git
git branch -M main
git push -u origin main
```

If GitHub asks for login, use a **Personal Access Token** instead of your password:
- GitHub → **Settings** → **Developer settings** → **Personal access tokens** → **Generate new token**.
- Give it `repo` scope, copy the token, and paste it when Git asks for a password.

---

Done. Your code is on GitHub. To push changes later:

```powershell
git add .
git commit -m "Describe your change"
git push
```
