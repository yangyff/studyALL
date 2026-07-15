module.exports = {
  apps: [
    {
      name: 'study',
      script: 'server.js',
      interpreter: 'node',
      // Pass env vars from .env file; dotenv/config in server.js loads it too
      env: {
        NODE_ENV: 'production',
        PORT: 3000,
      },
      // Restart on crash, not on file change
      watch: false,
      max_memory_restart: '200M',
      error_file: 'logs/err.log',
      out_file: 'logs/out.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss',
    },
  ],
}
