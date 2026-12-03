# Nexus SIEM firewall frontend deployment

Deploy the backend and migration before updating the frontend. The firewall settings page is available at `/firewalls` to workspace administrators. Administrators and analysts use the selected incident's response section to block or unblock its source IPv4 address.

## Windows PowerShell

Run in an existing checkout of Enterprise-SIEM-Frontend. Use Node.js 22.13+ or a supported later LTS version. Set the API URL to your deployed service. The example uses the isolated lab network. Use HTTPS and an explicitly approved frontend origin for any other installation.

```powershell
$ErrorActionPreference = 'Stop'
$PreviousFrontendCommit = (git rev-parse HEAD).Trim()
git status --short
git fetch origin feature/pdf-security-reports
if ($LASTEXITCODE) { throw 'Git fetch failed' }
git switch feature/pdf-security-reports
if ($LASTEXITCODE) { throw 'Git switch failed' }
git merge --ff-only origin/feature/pdf-security-reports
if ($LASTEXITCODE) { throw 'Fast-forward failed' }
$env:VITE_API_BASE_URL = 'http://192.168.1.10:5000/api'
npm.cmd ci
if ($LASTEXITCODE) { throw 'Dependency install failed' }
npm.cmd run build
if ($LASTEXITCODE) { throw 'Frontend build failed' }
Get-Item .\dist\index.html
```

Publish the complete `dist` directory using the existing static hosting process. Configure the host to fall back to `index.html` on application routes. Allow the exact deployed origin in the backend's `CORS_ALLOWED_ORIGINS`. Confirm administrator access to `/firewalls`, analyst incident controls and viewer read-only history.

To preview the build from the Windows host on the isolated lab network, run `npm.cmd run preview -- --host 127.0.0.1 --port 5173`. This server is for verification. Use the existing static host for deployment.

## Rollback

Redeploy the previous static artifact, or rebuild it from the revision recorded above and republish `dist`.

```powershell
git switch --detach $PreviousFrontendCommit
if ($LASTEXITCODE) { throw 'Git switch failed' }
npm.cmd ci
if ($LASTEXITCODE) { throw 'Dependency install failed' }
npm.cmd run build
if ($LASTEXITCODE) { throw 'Frontend rollback build failed' }
```

Coordinate disabling firewall writes and reconciling appliance changes with the backend operator. The frontend rollback does not change firewall state.
