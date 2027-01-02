const app = require('../src/app');

module.exports = (req, res) => {
  // Vercel routes /api/* here; the Express app mounts its endpoints from /.
  req.url = (req.url || '/').replace(/^\/api(?=\/|$)/, '') || '/';
  return app(req, res);
};
