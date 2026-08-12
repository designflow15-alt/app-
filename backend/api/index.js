require('dotenv').config();
const { createApp } = require('../src/app');

// Vercel's @vercel/node builder expects the module to export a request handler
// rather than a server bound to a port, unlike the Docker/local entrypoint in src/server.js.
module.exports = createApp();
