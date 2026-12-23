// Puts engine.js inside template.html to make the single-file page, index.html.
const fs = require('node:fs'), path = require('node:path');
const read = name => fs.readFileSync(path.join(__dirname, name), 'utf8');
fs.writeFileSync(path.join(__dirname, 'index.html'), read('template.html').replace('/*ENGINE*/', () => read('engine.js')));
console.log('index.html built');
