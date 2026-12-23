const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict'), test = require('node:test');
const e = Function(fs.readFileSync(path.join(__dirname, 'engine.js'), 'utf8') + ';return {browserName, systemName, isPublic, offsetMinutes, compare, leak, clock, verdicts}')();
const home = {ip: '203.0.113.5', org: 'Home Telecom', country: 'Saudi Arabia'}, vpn = {ip: '198.51.100.7', org: 'Example VPN', country: 'France'};

test('names browsers and systems', () => {
  const win = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36';
  assert.equal(e.browserName(win, false), 'Chrome');
  assert.equal(e.browserName(win, true), 'Brave');
  assert.equal(e.browserName(win + ' Edg/159.0.0.0', false), 'Edge');
  assert.equal(e.browserName('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Safari/605.1.15', false), 'Safari');
  assert.equal(e.systemName(win, 0), 'Windows');
  assert.equal(e.systemName('Macintosh', 5), 'iPad');
  assert.equal(e.systemName('Macintosh', 0), 'macOS');
  assert.equal(e.systemName('Linux; Android 16', 5), 'Android');
});
test('knows private addresses', () => {
  for (const ip of ['10.0.0.1', '192.168.1.4', '172.20.0.1', '100.101.2.3', '169.254.1.1', '127.0.0.1', 'fe80::1', 'fd00::1', '::1', 'abc.local', '']) assert.equal(e.isPublic(ip), false, ip);
  for (const ip of ['203.0.113.5', '172.32.0.1', '100.63.0.1', '2001:db8::1']) assert.equal(e.isPublic(ip), true, ip);
});
test('judges a VPN', () => {
  assert.equal(e.compare(home, home).level, 'bad');
  assert.equal(e.compare(home, {...home, ip: '203.0.113.99'}).level, 'warn');
  assert.equal(e.compare(home, vpn).level, 'good');
  assert.match(e.compare({ip: '1.1.1.1'}, {ip: '2.2.2.2'}).text, /a different network instead of your own provider/);
});
test('finds WebRTC leaks', () => {
  assert.equal(e.leak([home.ip, vpn.ip], vpn, home).level, 'bad');
  assert.equal(e.leak([home.ip], vpn, null).level, 'warn');
  assert.equal(e.leak([vpn.ip, '192.168.1.4'], vpn, home).level, 'good');
  assert.equal(e.leak(['x.local'], vpn, home).level, 'good');
  assert.equal(e.leak(['2001:db8::1'], vpn, home).level, 'warn');
  assert.equal(e.leak([home.ip], home, home).level, 'good');
});
test('never says hidden while the address leaks', () => {
  assert.deepEqual(e.verdicts(home, vpn, [home.ip, vpn.ip], true, 'Asia/Riyadh', 0).map(v => v.level), ['bad']);
  assert.deepEqual(e.verdicts(home, vpn, [vpn.ip], true, 'Asia/Riyadh', 0).map(v => v.level), ['good', 'good']);
});
test('compares clocks by time, not by name', () => {
  const when = Date.UTC(2026, 11, 23, 9, 30);
  assert.equal(e.offsetMinutes('Asia/Riyadh', when), 180);
  assert.equal(e.offsetMinutes('Asia/Kolkata', when), 330);
  assert.equal(e.clock('Asia/Riyadh', 'Asia/Kuwait', when), null);
  assert.equal(e.clock('Asia/Riyadh', 'Europe/Paris', when).level, 'warn');
  assert.equal(e.clock('Asia/Riyadh', 'not a zone', when), null);
  assert.equal(e.clock('Asia/Riyadh', undefined, when), null);
});
