# EGYGRILLZ Windows desktop monitor (Rainmeter)

A transparent Rainmeter skin aligned flush to the right edge of the desktop, with a subtle full-height sidebar backdrop so the dashboard occupies the full screen edge. Typography and charts use only white and grayscale. It shows studio KPIs, upcoming appointments, a seven-day vertical booking chart, a stacked collected-versus-due cashflow bar, and horizontal relative-volume bars for the open work pipeline. All chart accents and tracks are grayscale. It is not a website page.

The skin is draggable and saves its position. To move it, hold the left mouse button on a blank part of the widget and drag; if dragging is disabled in Rainmeter, right-click the Rainmeter tray icon, open **Manage**, then enable **Draggable** in the skin settings.

## What it shows

- Up to five upcoming appointments, today’s count, and the next-seven-days count.
- Recent unpaid invoice count and outstanding amount, pending quotes, and mould orders needing action (bounded recent Firestore records).
- Firebase sync state and the Cloudflare Worker health/configuration state.
- A generic Windows notification for an upcoming appointment or a new sync problem. Toasts never include client names or contact details.
- The widget itself is hidden by the Windows lock screen. The refresh task continues while the Windows session is locked and awake; when the PC sleeps, refreshes resume after wake.

The local snapshot contains appointment names and appointment times so Rainmeter can render them. It is saved only in the current Windows user profile. Authentication uses a Firebase refresh token protected with Windows DPAPI for the same Windows user; the staff password is not saved. Do not copy the local data/auth files to another account or computer.

## Install

1. Install Rainmeter from its official Windows distribution if it is not already installed. This widget does not need a paid service.
2. From this folder, right-click `Setup.ps1` and choose **Run with PowerShell** (or open PowerShell in the folder and run `Set-ExecutionPolicy -Scope Process Bypass; .\Setup.ps1`).
3. In the secure credential prompt, sign in with the same existing Firebase staff account used by the studio panel. The password is used only for Firebase sign-in; the script stores only the encrypted refresh token.
4. The setup script copies the skin, creates a per-user task that refreshes every five minutes while logged in, runs an initial refresh immediately, and opens Rainmeter’s manager. The scheduled task uses Windows PowerShell 5.1 explicitly so setup also works if launched from PowerShell 7. In Rainmeter, load `EGYGRILLZ\StudioMonitor\StudioMonitor.ini`.
5. Keep Windows notifications enabled if you want generic lock-screen alerts. Configure Windows notification previews to hide sensitive details; the widget's alerts themselves do not include client information.

The Cloudflare Worker health URL is configured in `Setup.ps1` and can be changed there if the Worker hostname changes. The monitor checks `/api/health`; it does not read Cloudflare Observability logs or expose an administrative API token. If a sync fails, the last successful dashboard values stay visible with a sync warning, and the safe error details are written to `%LOCALAPPDATA%\EGYGRILLZ\DesktopMonitor\sync-error.log` for troubleshooting.

## Standalone Work Links launcher

`WorkLinks` is a separate, icon-only macOS Liquid Glass-inspired launcher with a low-opacity floating capsule, a fine bright rim and specular glint, familiar brand-colored service marks, and custom colorful app tiles for EGYGRILLZ tools and pages. The glass background is deliberately translucent while every icon asset remains at full alpha and keeps its colors. Its icons open GitHub, Cloudflare, Firebase, Namecheap, EditX, the studio support panel, the order sheet, invoices, quotes, and the calculator in the default browser. npm and VS Code are intentionally omitted; there are no persistent text labels, only brief hover tooltips. Hovering gently magnifies the selected icon without shifting the rest of the dock, keeping the clickable areas stable. It stores no passwords, tokens, or user data and does not depend on the Studio Monitor.

To install only the launcher, extract this package and run `Install-QuickLinks.ps1` with PowerShell. It copies the complete skin including the WorkLinks `Icons` folder, checks that all ten icons were installed, then reloads and activates `EGYGRILLZ\\WorkLinks`. It does not prompt for Firebase credentials or modify the appointment monitor. Drag the translucent capsule to reposition it. Links can be changed in `Rainmeter/EGYGRILLZ/WorkLinks/WorkLinks.ini`.

To remove only the launcher, unload `EGYGRILLZ\\WorkLinks` in Rainmeter and remove `Documents\\Rainmeter\\Skins\\EGYGRILLZ\\WorkLinks`.

## Remove

Run `Uninstall.ps1` to remove this user's scheduled refresh task and studio widget files. It does not change Firestore rules, Worker secrets, or booking records.
