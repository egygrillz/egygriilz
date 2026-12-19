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
  assert.match(skin, /@Include=#@#WidgetData\.inc/);
  assert.match(skin, /BUSINESS INSIGHTS/);
  assert.match(skin, /UPCOMING APPOINTMENTS/);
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
