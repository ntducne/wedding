const path = require("node:path");

const envFile = process.env.WEDDING_ENV_FILE || path.join(__dirname, ".env");

module.exports = {
  apps: [
    {
      name: "wedding",
      cwd: __dirname,
      script: "server.js",
      node_args: [`--env-file=${envFile}`],
      env: { NODE_ENV: "production" },
    },
  ],
};
