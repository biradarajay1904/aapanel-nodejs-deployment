# Deploying my-react-app + my-express-api on aaPanel, on localhost (no domain)

These steps follow the aaPanel 8.0.8 deployment guide section by section. The only differences come from not having a domain yet:

| Guide step | What changes on localhost |
| --- | --- |
| 2.2 DNS A records | Replaced by **hosts file** entries for `app.test` and `api.test` |
| 3.2, 3.3, 5.3 SSL + Force HTTPS | **Skipped.** Let's Encrypt cannot issue certificates for local names. Everything runs on `http://` |
| `.env` values | `http://app.test` / `http://api.test` instead of `https://app.example.com` / `https://api.example.com` |
| Everything else | Same as the guide: static sites, `/dist` running directory, `try_files`, PM2, reverse proxy, `dist` / `dist2` / `dist3` rollback |

`.test` is a top-level name reserved for testing, so it never clashes with a real website.

Values used below:

| Placeholder | Value used here |
| --- | --- |
| Frontend site | `app.test` → `/www/wwwroot/app.test` |
| Backend site | `api.test` → `/www/wwwroot/api.test` |
| Backend port | `5000` |
| PM2 process name | `my-api` |
| Git branch | `main` |
| Server IP | `SERVER_IP` (your Ubuntu VM's IP, for example `192.168.1.50`) |
| GitHub user | `YOUR_GITHUB_USERNAME` |

---

## 1. Put the code on GitHub (on your own computer)

The guide clones **one repository per site** into the site folder, so the project is two repositories.

1. On GitHub, create two **empty** repositories (no README, no .gitignore): `my-react-app` and `my-express-api`. Public is simplest for a first run. Private works too with deploy keys (guide section 2.7).
2. Unzip the download and push each folder:

```bash
cd my-express-api
git init -b main
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/YOUR_GITHUB_USERNAME/my-express-api.git
git push -u origin main

cd ../my-react-app
git init -b main
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/YOUR_GITHUB_USERNAME/my-react-app.git
git push -u origin main
```

Check on GitHub that `.env.example` is there and `.env` / `node_modules` are not.

---

## 2. Get a local Ubuntu server

aaPanel needs Ubuntu and takes over Nginx and other system software, so install it on a **separate Ubuntu machine**, not on your everyday OS.

**Recommended: VirtualBox VM**

1. Install VirtualBox and create a VM with **Ubuntu Server 22.04 LTS** (24.04 also works): 2 GB RAM, 2 CPUs, 20 GB disk.
2. VM **Settings > Network > Adapter 1 > Attached to: Bridged Adapter**. The VM gets its own IP on your network, reachable from your PC.
3. During the Ubuntu install, tick **Install OpenSSH server**.
4. After login, find the IP (this is your `SERVER_IP`):

```bash
ip -4 addr show | grep inet
```

From your PC you can now `ssh youruser@SERVER_IP`, then `sudo -i` to become root.

**Alternative: WSL2 on Windows.** Ubuntu 22.04 in WSL2 can run aaPanel if systemd is on (`/etc/wsl.conf` with `[boot]` and `systemd=true`, then `wsl --shutdown`). In that case `SERVER_IP` is `127.0.0.1`. A VM behaves more like a real server and is less likely to fight with things already using port 80 on Windows.

---

## 3. Install aaPanel and the tools (guide 2.3 to 2.8)

Run as root on the VM.

**3.1 Install aaPanel (guide 2.3)**

```bash
URL=https://www.aapanel.com/script/install_panel_en.sh && if [ -f /usr/bin/curl ];then curl -ksSO "$URL" ;else wget --no-check-certificate -O install_panel_en.sh "$URL";fi;bash install_panel_en.sh forum
```

Answer `y`. Save the printed panel address, username and password (`bt default` shows them again). Open the panel from your PC using the **internal address** with `SERVER_IP`, for example `https://192.168.1.50:31750/abcdefg`, and accept the self-signed certificate warning.

**3.2 Firewall (guide 2.4).** In **Security**, make sure port **80** and the **panel port** are open. Do **not** open 5000. No cloud firewall is involved on a local VM.

**3.3 Nginx (guide 2.5).** **App Store** > install **Nginx** (fast install is fine).

**3.4 Node.js and PM2 (guide 2.6).** **Website > Node.js Project > Node version manager** > install the current **LTS** (Node 20 or 22) > set **Command line ver** to it. Then open a **new** Terminal:

```bash
node -v && npm -v
npm install -g pm2
pm2 -v
```

**3.5 Git (guide 2.7)**

```bash
git --version || (apt update && apt install -y git)
```

**3.6 Swap (guide 2.8).** Only if the VM has 1 GB RAM or `npm run build` gets "Killed". Follow guide section 2.8.

---

## 4. Fake domains with the hosts file (replaces guide 2.2)

Both test names must point to the VM in **two places**.

**On your PC** (the computer running the browser), edit the hosts file as administrator:

- Windows: `C:\Windows\System32\drivers\etc\hosts` (open Notepad with "Run as administrator")
- macOS / Linux: `/etc/hosts` (`sudo nano /etc/hosts`)

Add (use your real `SERVER_IP`):

```
192.168.1.50   app.test api.test
```

On Windows, run `ipconfig /flushdns` afterwards.

**On the VM** (so `curl` tests from the aaPanel Terminal work):

```bash
echo "127.0.0.1   app.test api.test" >> /etc/hosts
getent hosts app.test api.test
```

Check from your PC: `ping app.test` must answer from `SERVER_IP`.

> Why: the browser and Nginx choose a site by its name. Without DNS, the hosts file is what tells your PC that `app.test` lives on the VM.

---

## 5. Deploy the backend first (guide section 5)

Doing the API first means the frontend shows "API is up" the moment it goes live. The guide's order (frontend first) also works.

**5.1 Add the site (guide 5.2).** **Website > PHP Project > Add site**: Domain name `api.test`, Website Path `/www/wwwroot`, PHP version **Static**, FTP and Database **Not create**. Do **not** tick SSL. Submit.

> If the panel refuses the name `api.test`, use the IP-and-port fallback in section 9.

**5.2 Skip SSL (guide 5.3).**

**5.3 Clear the default files and clone (guide 5.4).** In **Website > Conf (api.test) > Directory**, switch **Anti-XSS attack** off (removes `.user.ini`). Then in **Terminal**:

```bash
cd /www/wwwroot/api.test
pwd                                  # must print /www/wwwroot/api.test
rm -f index.html 404.html .htaccess
ls -la                               # empty (only . and ..)
git clone -b main https://github.com/YOUR_GITHUB_USERNAME/my-express-api.git .
ls -la                               # server.js, package.json, ecosystem.config.js ...
```

If Git says "dubious ownership": `git config --global --add safe.directory /www/wwwroot/api.test`

**5.4 Install packages (guide 5.5)**

```bash
npm ci --omit=dev
```

**5.5 Create .env (guide 5.6)**

```bash
cp .env.example .env
nano .env
chmod 600 .env
```

Content for localhost:

```
NODE_ENV=production
PORT=5000
HOST=127.0.0.1
CORS_ORIGIN=http://app.test,http://localhost:5173
```

`CORS_ORIGIN` must match the address bar exactly: `http://`, no trailing slash. `http://localhost:5173` lets the Vite dev server on your PC use this API too; remove it if you do not need that.

**5.6 Start with PM2 (guide 5.7, 7.5).** The repo has an ecosystem file that sets the name `my-api` and the working folder:

```bash
cd /www/wwwroot/api.test
pm2 start ecosystem.config.js
pm2 list                             # my-api must be "online"
```

(Equivalent to the guide's `pm2 start server.js --name my-api`.)

**5.7 Check logs and the local port (guide 5.8)**

```bash
pm2 logs my-api --lines 20 --nostream
curl http://127.0.0.1:5000/api/health
# expect: {"status":"ok","name":"my-express-api",...}
```

**5.8 Survive reboots (guide 5.9)**

```bash
pm2 save
pm2 startup        # copy the ONE "sudo env PATH=..." line it prints, paste it, press Enter
pm2 save
```

**5.9 Reverse proxy (guide 5.10).** **Website > Conf (api.test) > Reverse proxy > Add reverse proxy**:

- Proxy dir: `/`
- Target URL: `http://127.0.0.1:5000`
- Sent Domain: keep the pre-filled value
- Enable cache: off

Confirm, and check the proxy shows as enabled.

**5.10 Test (guide 5.11).** On the VM:

```bash
curl -i http://api.test/api/health
curl -i -H "Origin: http://app.test" http://api.test/api/health
# look for: HTTP/1.1 200 OK  and  Access-Control-Allow-Origin: http://app.test
```

On your PC, open `http://api.test/api/health` in the browser: you should see the JSON (no padlock, that is expected on localhost).

---

## 6. Deploy the frontend (guide section 3)

**6.1 Add the site (guide 3.1).** **Website > PHP Project > Add site**: Domain `app.test`, PHP version **Static**, no FTP, no database, no SSL.

**6.2 Skip SSL and Force HTTPS (guide 3.2, 3.3).**

**6.3 Clear the default files and clone (guide 3.4).** Switch **Anti-XSS attack** off in **Conf (app.test) > Directory**, then:

```bash
cd /www/wwwroot/app.test
pwd                                  # must print /www/wwwroot/app.test
rm -f index.html 404.html .htaccess
ls -la                               # empty
git clone -b main https://github.com/YOUR_GITHUB_USERNAME/my-react-app.git .
```

**6.4 Install packages (guide 3.5)**

```bash
npm ci
```

(Full install, not `--omit=dev`: Vite is a dev dependency and is needed for the build.)

**6.5 Create .env BEFORE building (guide 3.6)**

```bash
cp .env.example .env
nano .env
```

```
VITE_API_BASE_URL=http://api.test
VITE_APP_NAME=My App
```

**6.6 Build (guide 3.7)**

```bash
npm run build
ls -la dist                          # index.html, favicon.svg, assets/
```

**6.7 Running directory (guide 3.8).** **Website > Conf (app.test) > Directory > Running directory** = `/dist` > **Save**.

**6.8 try_files (guide 3.9).** **Website > Conf (app.test) > Config**. Inside `server { ... }`, after the `include .../extension/app.test/*.conf;` line and before `#CERT-APPLY-CHECK--START` (if present), add:

```nginx
location / {
    try_files $uri $uri/ /index.html;
}
```

Save. If the panel reports "duplicate location", edit the existing `location /` block instead of adding a second one.

**6.9 Test (guide 3.10).** On your PC open `http://app.test`:

1. The Status page shows a green **API is up**, with API base URL `http://api.test`.
2. Open **Notes**, add a note, click it, press **F5** on the note page: it must reload, not show an Nginx 404.
3. Open `http://app.test/some/deep/route` directly: you get the app's own "Page not found" page.
4. Developer tools > Network: calls go to `http://api.test/api/...` with status 200.

On the VM:

```bash
curl -I http://app.test/some/route    # expect: 200, content-type: text/html
```

---

## 7. Updates and rollback (guide sections 4 and 6)

Both repos contain the scripts, so after the first deployment an update is one command.

**Frontend** (push your changes to GitHub first):

```bash
cd /www/wwwroot/app.test
echo 'dist*/' >> .git/info/exclude    # once, keeps git status quiet
bash deploy-frontend.sh                # pull, npm ci, build to dist_new, old dist -> distN, dist_new -> dist
```

Rollback:

```bash
bash rollback-frontend.sh              # restores the newest backup (highest distN), faulty build -> dist_bad
bash rollback-frontend.sh dist3        # or restore a specific one
rm -rf dist_bad                        # later, once you are sure
```

Keep only the latest three backups:

```bash
bash cleanup-builds.sh                 # dry run
bash cleanup-builds.sh --yes           # delete
```

**Backend:**

```bash
bash /www/wwwroot/api.test/deploy-backend.sh   # pull, npm ci --omit=dev, pm2 restart --update-env, health check
```

Rollback (guide 6.2):

```bash
cd /www/wwwroot/api.test
git log --oneline -n 10
git checkout <good-commit-id>
npm ci --omit=dev && pm2 restart my-api --update-env
# after the fix is pushed:
git checkout main && git pull origin main && npm ci --omit=dev && pm2 restart my-api --update-env
```

Notes are stored in `/www/wwwroot/api.test/data/notes.json` (ignored by Git), so deploys and rollbacks keep them.

---

## 8. When you buy a real domain

1. Point A records for `app.yourdomain.com` and `api.yourdomain.com` to a public server (guide 2.2). A local VM is not reachable by Let's Encrypt.
2. Add the two sites with the real names and follow the guide exactly, **including** SSL and Force HTTPS.
3. Frontend `.env`: `VITE_API_BASE_URL=https://api.yourdomain.com`, then rebuild (`bash deploy-frontend.sh`).
4. Backend `.env`: `CORS_ORIGIN=https://app.yourdomain.com`, then `pm2 restart my-api --update-env`.
5. Remove the `app.test` / `api.test` lines from the hosts files.

No code changes are needed: only the two `.env` files.

---

## 9. Fallback if aaPanel rejects `.test` names: IP and port

Use one IP with two ports instead of two names.

| | Site "domain" in Add site | `.env` |
| --- | --- | --- |
| Frontend | `SERVER_IP:8080` | `VITE_API_BASE_URL=http://SERVER_IP:8081` |
| Backend | `SERVER_IP:8081` | `CORS_ORIGIN=http://SERVER_IP:8080` |

Open ports 8080 and 8081 in **Security** (still never 5000). Everything else is the same; no hosts file needed. Open `http://SERVER_IP:8080`.

---

## 10. Troubleshooting on localhost

| Symptom | Likely cause and fix |
| --- | --- |
| Browser shows "site can't be reached" for app.test | Hosts file on your PC missing or wrong IP. `ping app.test` must reply from `SERVER_IP`. Run `ipconfig /flushdns` on Windows. Browsers with "Secure DNS" (DoH) can ignore hosts: turn it off for testing |
| Browser jumps to `https://app.test` | Force HTTPS was switched on, or the browser cached a redirect. Turn Force HTTPS off and type `http://` explicitly |
| aaPanel default "site created successfully" page | Running directory not set to `/dist`, or default `index.html` not deleted |
| Nginx 404 on refresh of `/notes/...` | `try_files` block missing (step 6.8) |
| Status page: "API not reachable" | Go through: `pm2 list` (online?), `curl http://127.0.0.1:5000/api/health`, reverse proxy target, `CORS_ORIGIN` exactly `http://app.test` |
| Console: "blocked by CORS policy" | `CORS_ORIGIN` does not match the address bar. Fix `.env`, then `pm2 restart my-api --update-env` |
| Page still calls the old API URL | `.env` changed after the build. Rebuild: `bash deploy-frontend.sh` |
| `node: command not found` in Terminal | Set **Command line ver** in Node version manager, open a new Terminal |
| `502 Bad Gateway` on api.test | PM2 process stopped or crashing: `pm2 logs my-api --err --lines 100` |
| Build "Killed" / heap out of memory | Add swap (guide 2.8) or `NODE_OPTIONS=--max-old-space-size=2048 npm run build` |
| After VM reboot the API is down | `pm2 startup` command not run. Repeat step 5.8 |
| VM IP changed (DHCP) | Update both hosts files, or give the VM a reserved IP in your router |
