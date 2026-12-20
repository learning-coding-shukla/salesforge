require('dotenv').config({
  path: require('path').resolve(__dirname, '../.env'),
});

const { defineConfig } = require('@prisma/prisma7/config');

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL is not defined');
}

module.exports = defineConfig({
  schema: 'prisma/schema.prisma',

  migrations: {
    path: 'prisma/migrations',
    seed: 'node prisma/seed.js'
  },

  datasource: {
    url: process.env.DATABASE_URL
  }
});