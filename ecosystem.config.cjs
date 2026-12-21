const runAs = process.env.LINAJE_API_USER

module.exports = {
  apps: [
    {
      name: 'linaje-api',
      cwd: './backend',
      script: 'dist/server.js',
      node_args: '--enable-source-maps',
      instances: 1,
      exec_mode: 'fork',
      ...(runAs ? { uid: runAs, gid: runAs } : {}),
      env_production: {
        NODE_ENV: 'production',
        PORT: 4000,
        HOST: '127.0.0.1',
        SIGNUP_PROMPTS: 'true',
      },
      max_memory_restart: '512M',
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
      error_file: './logs/api-error.log',
      out_file: './logs/api-out.log',
      merge_logs: true,
      restart_delay: 3000,
      max_restarts: 10,
    },
  ],
}
