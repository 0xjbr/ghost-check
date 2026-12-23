'use strict';
// Decisions only: no network and no page access, so every rule can be tested.

function browserName(ua, isBrave) {
  if (isBrave) return 'Brave';
  const rules = [[/Edg(e|A|iOS)?\//, 'Edge'], [/OPR\/|Opera/, 'Opera'], [/SamsungBrowser/, 'Samsung Internet'], [/Firefox\/|FxiOS/, 'Firefox'], [/Chrome\/|CriOS/, 'Chrome'], [/Safari\//, 'Safari']];
  return (rules.find(([rule]) => rule.test(ua)) || [, 'an unknown browser'])[1];
}

function systemName(ua, touchPoints) {
  if (/Android/.test(ua)) return 'Android';
  if (/iPhone|iPod/.test(ua)) return 'iPhone';
  // An iPad introduces itself as a Mac, but Macs have no touch screen.
  if (/iPad/.test(ua) || (/Macintosh/.test(ua) && touchPoints > 1)) return 'iPad';
  if (/Windows/.test(ua)) return 'Windows';
  if (/Macintosh/.test(ua)) return 'macOS';
  if (/CrOS/.test(ua)) return 'ChromeOS';
  return /Linux/.test(ua) ? 'Linux' : 'an unknown system';
}

const family = ip => ip.includes(':') ? 6 : 4;

function isPublic(ip) {
  if (!ip || ip.endsWith('.local')) return false;
  if (family(ip) === 6) return !/^(::1?$|fe[89ab]|f[cd])/i.test(ip);
  const [a, b] = ip.split('.').map(Number);
  return !(a === 0 || a === 10 || a === 127 || (a === 100 && b >= 64 && b < 128) || (a === 169 && b === 254) || (a === 172 && b >= 16 && b < 32) || (a === 192 && b === 168));
}

function offsetMinutes(zone, when) {
  if (!zone) return null; // Without this, Intl silently uses the device's own zone.
  try {
    const parts = Object.fromEntries(new Intl.DateTimeFormat('en-US', {timeZone: zone, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric'}).formatToParts(when).map(p => [p.type, +p.value]));
    return Math.round((Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute) - Math.floor(when / 60000) * 60000) / 60000);
  } catch { return null; }
}

function compare(before, after) {
  if (before.ip === after.ip) return {level: 'bad', title: 'Your address did not change', text: 'Sites still see the same address as before. If your VPN is on, it is not covering this browser.'};
  if (before.org && before.org === after.org) return {level: 'warn', title: 'New address, same provider', text: `You are still seen on ${after.org}. That usually means your connection restarted, not that a VPN is hiding you.`};
  return {level: 'good', title: 'Your address is hidden', text: `Sites now see ${after.org || 'a different network'}${after.country ? ' in ' + after.country : ''} instead of ${before.org || 'your own provider'}.`};
}

function leak(found, current, first) {
  const seen = [...new Set(found.filter(isPublic))];
  if (first && first.ip !== current.ip && seen.includes(first.ip)) return {level: 'bad', title: 'Your first address still leaks', text: `Sites see a new address, but WebRTC still gives away ${first.ip}. Turn on WebRTC protection in your VPN or browser.`};
  if (!seen.length) return {level: 'good', title: 'WebRTC shows nothing', text: 'The browser did not reveal an address through video call features.'};
  const other = seen.find(ip => ip !== current.ip && family(ip) === family(current.ip));
  if (other) return {level: 'warn', title: 'WebRTC shows a second address', text: `A site can also find ${other}. If that is your real address, your VPN is leaking.`};
  if (seen.includes(current.ip)) return {level: 'good', title: 'WebRTC shows the same address', text: 'It does not reveal anything that sites did not already see.'};
  return {level: 'warn', title: 'WebRTC shows another type of address', text: `A site can also find ${seen[0]}. Check that your VPN covers both IPv4 and IPv6.`};
}

// A leak cancels the good news that the address changed.
function verdicts(first, current, rtc, repeated, browserZone, when) {
  const webrtc = leak(rtc, current, first), change = repeated && webrtc.level !== 'bad' && compare(first, current);
  return [change, webrtc, clock(browserZone, current.timezone, when)].filter(Boolean);
}

function clock(browserZone, addressZone, when) {
  const mine = offsetMinutes(browserZone, when), theirs = offsetMinutes(addressZone, when);
  if (mine === null || theirs === null || mine === theirs) return null;
  return {level: 'warn', title: 'Your clock does not match your address', text: `Your device is set to ${browserZone}, but your address is in ${addressZone}. A site can guess that you use a VPN or that you are travelling.`};
}
