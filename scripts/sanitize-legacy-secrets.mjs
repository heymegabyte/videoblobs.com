#!/usr/bin/env node
import { readFileSync, writeFileSync } from 'node:fs';

const configFiles = [
  'projects/memezone/functions/src/app.config.ts',
  'projects/musicblobs/functions/src/app.config.ts',
  'projects/thebestsites/functions/src/app.config.ts',
  'projects/videoblobs/functions/src/app.config.ts',
  'scripts/prebuild/src/app.config.ts',
  'scripts/prebuild/build/app.config.js',
];

const replacements = [
  [/(?:const|var) iftttKey = '[^']*';/g, "const iftttKey = process.env.IFTTT_KEY || '';"],
  [/(algolia:\s*\{\s*apiKey:\s*)'[^']*'/g, "$1process.env.ALGOLIA_API_KEY || ''"],
  [/(coconut:\s*\{\s*key:\s*)'[^']*'/g, "$1process.env.COCONUT_API_KEY || ''"],
  [/(digitalOcean:\s*\{\s*space:\s*\{[\s\S]*?key:\s*)'[^']*'/g, "$1process.env.DIGITALOCEAN_SPACES_ACCESS_KEY_ID || ''"],
  [/(digitalOcean:\s*\{\s*space:\s*\{[\s\S]*?secret:\s*)'[^']*'/g, "$1process.env.DIGITALOCEAN_SPACES_SECRET_ACCESS_KEY || ''"],
  [/(mailchimp:\s*\{[\s\S]*?key:\s*)'[^']*'/g, "$1process.env.MAILCHIMP_API_KEY || ''"],
  [/(pinterest:\s*\{\s*en:\s*\{\s*key:\s*)'[^']*'/g, "$1process.env.PINTEREST_API_KEY || ''"],
  [/(sentry:\s*\{\s*dsn:\s*)'[^']*'/g, "$1process.env.SENTRY_DSN || ''"],
  [/(wasabi:\s*\{\s*accessKey:\s*)'[^']*'/g, "$1process.env.WASABI_CLIENT_ID || ''"],
  [/(wasabi:\s*\{[\s\S]*?secretKey:\s*)'[^']*'/g, "$1process.env.WASABI_CLIENT_SECRET || ''"],
  [/youtube:\s*\{\s*key:\s*'[^']*',\s*keys:\s*\[[\s\S]*?\]\s*\}/g,
    "youtube: {\n    key: process.env.YOUTUBE_API_KEY || '',\n    keys: (process.env.YOUTUBE_API_KEYS || '').split(',').filter(Boolean)\n  }"],
];

for (const file of configFiles) {
  let text = readFileSync(file, 'utf8');
  for (const [pattern, replacement] of replacements) text = text.replace(pattern, replacement);
  writeFileSync(file, text);
}

for (const project of ['memezone', 'musicblobs', 'thebestsites', 'videoblobs']) {
  const file = `projects/${project}/package.json`;
  const parsed = JSON.parse(readFileSync(file, 'utf8'));
  const variables = parsed?.cordova?.plugins?.['twitter-connect-plugin'];
  if (variables) {
    for (const name of ['FABRIC_KEY', 'TWITTER_KEY', 'TWITTER_SECRET']) {
      if (Object.hasOwn(variables, name)) variables[name] = '';
    }
  }
  writeFileSync(file, `${JSON.stringify(parsed, null, 2)}\n`);

  const generatorFile = `projects/${project}/generator-config.json`;
  const generator = JSON.parse(readFileSync(generatorFile, 'utf8'));
  if (Object.hasOwn(generator, 'tinifyKey')) generator.tinifyKey = '';
  if (generator.cloudflare && Object.hasOwn(generator.cloudflare, 'apiKey')) generator.cloudflare.apiKey = '';
  writeFileSync(generatorFile, `${JSON.stringify(generator, null, 2)}\n`);
}
