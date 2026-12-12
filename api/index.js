const serverHandler = require('../server');

module.exports = async function handler(req, res) {
  try {
    return await serverHandler(req, res);
  } catch (err) {
    console.error('[GATEPrep 2028 Vercel Invocation Error]', err);
    if (!res.headersSent) {
      res.statusCode = 500;
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.end(JSON.stringify({
        error: 'Server startup or invocation failed',
        detail: err && err.message ? err.message : String(err)
      }));
    }
  }
};

module.exports.config = {
  api: {
    bodyParser: false
  }
};
