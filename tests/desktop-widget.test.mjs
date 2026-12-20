import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const read = (rel) => fs.readFileSync(path.join(root, rel), 'utf8');

test('desktop monitor is a local Rainmeter skin with private, minimal appointment access', () => {
  const skin = read('desktop-widget/Rainmeter/EGYGRILLZ/StudioMonitor/StudioMonitor.ini');
  const refresh = read('desktop-widget/Refresh-Data.ps1');
  const setup = read('desktop-widget/Setup.ps1');
  const readme = read('desktop-widget/README.md');
  const linksSkin = read('desktop-widget/Rainmeter/EGYGRILLZ/WorkLinks/WorkLinks.ini');
  const linksInstaller = read('desktop-widget/Install-QuickLinks.ps1');

  assert.match(skin, /AlwaysOnTop=0/);
  assert.match(skin, /Draggable=1/);
  assert.match(skin, /SavePosition=1/);
  assert.match(skin, /AnchorX=100%/);
  assert.match(skin, /WindowY=0[\s\S]*AnchorY=0/);
  assert.match(skin, /\[SidePanel\][\s\S]*Shape=Rectangle 0,0,460,#WORKAREAHEIGHT#/);
  assert.match(skin, /Work pipeline|WORK PIPELINE/);
  assert.match(skin, /Accent=178,178,178,255/);
  assert.doesNotMatch(skin, /141,182,0|8DB600/);
  assert.match(skin, /Fill Color #Accent#/);
  assert.match(skin, /FontColor=#White#/);
  assert.doesNotMatch(skin, /\b(?:Blue|Cyan|Green|Orange|Pink|Purple|Indigo)=/);
  assert.match(skin, /FontFace=Segoe UI Light[\s\S]*FontSize=42/);
  assert.match(skin, /\[Clock\][\s\S]*Y=-1[\s\S]*FontSize=42/);
  assert.match(skin, /\[Date\][\s\S]*Y=56/);
  assert.match(skin, /CashDueBar/);
  assert.match(skin, /Text=#Collected#/);
  assert.doesNotMatch(skin, /@Include=.*WidgetData\.inc/);
  assert.match(skin, /\[Variables\][\s\S]*TodayCount=--/);
  assert.match(skin, /DAILY BOOKINGS  \/  NEXT 7 DAYS/);
  assert.match(skin, /NEXT APPOINTMENTS/);
  assert.match(skin, /\[Bar1\][\s\S]*Shape=Rectangle/);
  assert.doesNotMatch(skin, /Fill Color #Panel#|Fill Color #Card#|Stroke Color/);
  assert.match(refresh, /GetFullPath\(\(Join-Path \$Resources '..\\StudioMonitor\.ini'\)\)/);
  assert.match(refresh, /Rainmeter variable '\$key' is missing/);
  const variables = skin.match(/\[Variables\]([\s\S]*?)\n\[/)?.[1] ?? '';
  const generatedKeys = refresh.match(/\$keys = @\(([^)]+)\)/)?.[1]
    .split(',').map((key) => key.replaceAll("'", '').trim()) ?? [];
  assert.ok(generatedKeys.length >= 20, 'refresh script should update the inline Rainmeter variables');
  for (const key of generatedKeys) {
    assert.match(variables, new RegExp(`^${key}=`, 'm'), `missing inline Rainmeter variable ${key}`);
  }
  for (const insight of ['#InvoiceCount#', '#Outstanding#', '#QuoteCount#', '#MouldCount#', '#NextFive#']) {
    assert.ok(skin.includes(insight), `skin should render ${insight}`);
  }
  assert.match(refresh, /NextFive/);
  assert.match(refresh, /sync-error\.log/);
  assert.match(refresh, /Keep the last known dashboard values/);
  assert.match(refresh, /if \(-not \$Values\.ContainsKey\(\$key\)\) \{ continue \}/);
  assert.match(refresh, /Read-Collection 'invoices'/);
  assert.match(refresh, /Read-Collection 'quotes'/);
  assert.match(refresh, /Read-Collection 'mould_orders'/);
  assert.match(setup, /schtasks\.exe \/Create \/SC MINUTE \/MO 5/);
  assert.ok(setup.includes(String.raw`WindowsPowerShell\v1.0\powershell.exe`));
  assert.doesNotMatch(setup, /Join-Path \$PSHOME 'powershell\.exe'/);
  assert.match(setup, /-Wait -PassThru/);
  assert.match(refresh, /if \(\$script:RefreshFailed\) \{ exit 1 \}/);
  assert.match(setup, /Get-Credential/);
  assert.match(setup, /Export-Clixml/);
  assert.match(refresh, /ConvertTo-SecureString/);
  assert.match(refresh, /collectionId = 'appointments'/);
  assert.match(refresh, /fieldPath = 'name'/);
  assert.match(refresh, /fieldPath = 'service'/);
  assert.doesNotMatch(refresh, /fieldPath = '(?:phone|email|notes)'/);
  assert.match(refresh, /Unlock the computer to view details/);
  assert.doesNotMatch(refresh, /BalloonTipText\s*=.*\$appointment\.(?:Name|Phone|Email)/);
  assert.match(readme, /password is not saved/i);
  assert.match(readme, /hidden by the Windows lock screen/i);

  assert.match(linksSkin, /Information=.*Floating macOS Liquid Glass-inspired work dock/);
  const launcherUrls = [
    'https://github.com/egygrillz/egygriilz',
    'https://dash.cloudflare.com/0295e491d238d18e7bd3256ca6094939/workers/services/view/egygillz-api/production',
    'https://console.firebase.google.com/project/egygrillz-studio/overview',
    'https://ap.www.namecheap.com/domains/list/',
    'https://egygrillz.com/editx.html',
    'https://egygrillz.com/staff-panel-x7k2',
    'https://egygrillz.com/order-sheet.html',
    'https://egygrillz.com/invoice',
    'https://egygrillz.com/quotes.html',
    'https://egygrillz.com/calculator.html',
  ];
  for (const url of launcherUrls) assert.ok(linksSkin.includes(url), `launcher should include ${url}`);
  assert.doesNotMatch(linksSkin, /npmjs|visualstudio|code\.visualstudio|Meter=String|^Text=/m);
  assert.equal((linksSkin.match(/Meter=Image/g) ?? []).length, launcherUrls.length);
  assert.match(linksSkin, /WindowY=94%[\s\S]*AnchorY=100%/);
  assert.match(linksSkin, /Dock=246,249,255,66/);
  assert.match(linksSkin, /Shape=Rectangle 0,0,860,90,45 \| Fill Color #Dock#/);
  assert.match(linksSkin, /\[DockGlint\][\s\S]*Fill Color 255,255,255,92/);
  assert.match(linksSkin, /\[GitHub\][\s\S]*X=43/);
  assert.match(linksSkin, /\[Calculator\][\s\S]*X=763/);
  assert.match(linksSkin, /ImageName=#CURRENTPATH#Icons\\[a-z]+\.png/);
  assert.equal((linksSkin.match(/ImageAlpha=255/g) ?? []).length, launcherUrls.length);
  assert.doesNotMatch(linksSkin, /ImageTint=/);
  assert.match(linksSkin, /LeftMouseUpAction=\["https:/);
  assert.match(linksInstaller, /IconSource/);
  assert.match(linksSkin, /MouseOverAction=.*DockHoverSize|MouseOverAction=.*W 62/);
  assert.match(linksSkin, /MouseLeaveAction=/);
  assert.match(linksSkin, /Draggable=1/);
  assert.match(linksSkin, /SavePosition=1/);
  assert.match(linksSkin, /Fill Color #Dock#/);
  assert.doesNotMatch(linksSkin, /!Execute/);
  assert.match(linksSkin, /LeftMouseUpAction=\["https:/);
  for (const icon of ['github','cloudflare','firebase','namecheap','editx','support','ordersheet','invoice','quotes','calculator']) {
    const iconPath = path.join(root, 'desktop-widget/Rainmeter/EGYGRILLZ/WorkLinks/Icons', `${icon}.png`);
    assert.ok(fs.existsSync(iconPath), `missing launcher logo ${icon}`);
    const iconHeader = fs.readFileSync(iconPath);
    assert.equal(iconHeader.readUInt32BE(16), 256, `${icon} icon width`);
    assert.equal(iconHeader.readUInt32BE(20), 256, `${icon} icon height`);
  }
  assert.match(linksInstaller, /WorkLinks\.ini/);
  assert.match(linksInstaller, /IconSource/);
  assert.match(linksInstaller, /RequiredIcons/);
  assert.ok(linksInstaller.includes("'Icons'"));
  assert.match(linksInstaller, /ActivateConfig/);
  assert.doesNotMatch(linksInstaller, /Get-Credential|Export-Clixml|schtasks\.exe/);
});
