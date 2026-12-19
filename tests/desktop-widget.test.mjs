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

  assert.match(skin, /AlwaysOnTop=0/);
  assert.match(skin, /Draggable=1/);
  assert.match(skin, /SavePosition=1/);
  assert.match(skin, /AnchorX=100%/);
  assert.match(skin, /Work pipeline|WORK PIPELINE/);
  assert.match(skin, /Fill Color #Blue#/);
  assert.match(skin, /FontColor=#White#/);
  assert.doesNotMatch(skin, /@Include=.*WidgetData\.inc/);
  assert.match(skin, /\[Variables\][\s\S]*TodayCount=--/);
  assert.match(skin, /BOOKINGS BY DAY  \/  NEXT 7 DAYS/);
  assert.match(skin, /UP NEXT/);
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
  assert.match(refresh, /Read-Collection 'invoices'/);
  assert.match(refresh, /Read-Collection 'quotes'/);
  assert.match(refresh, /Read-Collection 'mould_orders'/);
  assert.match(setup, /schtasks\.exe \/Create \/SC MINUTE \/MO 5/);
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
});
