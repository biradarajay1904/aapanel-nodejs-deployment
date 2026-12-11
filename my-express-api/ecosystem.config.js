// PM2 ecosystem file (guide section 7.5).
// Start with:   pm2 start ecosystem.config.js
// cwd is this folder, so dotenv finds .env no matter where you run the command from.
// Keep PORT in .env only: a value set in `env` below would override .env.
module.exports = {
  apps: [
    {
      name: 'my-api',
      script: './server.js',
      cwd: __dirname,
      exec_mode: 'fork',
      instances: 1,
      max_memory_restart: '300M',
      time: true,
      env: {
        NODE_ENV: 'production',
      },
    },
  ],
};
