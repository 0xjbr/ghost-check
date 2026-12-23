# Ghost Check

[![Tests](https://github.com/0xjbr/ghost-check/actions/workflows/tests.yml/badge.svg)](https://github.com/0xjbr/ghost-check/actions/workflows/tests.yml)

See what every website learns about you, and find out whether your VPN really hides you.

## [Check yourself](https://0xjbr.github.io/ghost-check/)

[![A VPN test that passed](docs/screenshot.png)](https://0xjbr.github.io/ghost-check/)

- **Your connection:** address, provider, country and approximate city
- **VPN test:** check with it off, turn it on, check again, and get a plain answer
- **WebRTC leak test:** finds addresses that your browser reveals through video call features
- **Clock test:** spots a time zone that does not match your address
- **Your browser:** the details sites can use to recognize you without cookies
- Copy everything as JSON

## Privacy

Nothing is sent until you press the button. The check then sends your address to [GeoJS](https://www.geojs.io/), a free lookup service, and opens a WebRTC test with a Cloudflare server. Your browser details stay on your device. Results are kept in the tab until you close it.

## Limits

City lookups are guesses. Passing these tests does not make you anonymous: accounts, cookies and your browser's details can still identify you. DNS leaks are not tested, because that needs a special server.

## Develop

The rules are in `engine.js`, the page in `template.html`. With Node.js:

```
node --test        # test the rules
node build.cjs     # rebuild index.html
```

See also: [Ghost Phone](https://0xjbr.github.io/ghost-phone/) and [Ghost PC](https://0xjbr.github.io/ghost-pc/)

---

Programmed by Saud Aljabri · © 2026
