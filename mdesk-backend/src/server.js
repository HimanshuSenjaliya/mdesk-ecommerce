const app = require('./app');
const env = require('./config/env');
const { migrate } = require('./config/migrations');

migrate()
  .then(() => app.listen(env.port, () => console.log(`MDesk API running on port ${env.port}`)))
  .catch(error => {
    console.error('Database migration failed:', error);
    process.exit(1);
  });
