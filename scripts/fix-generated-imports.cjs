#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const glob = require('glob');

// Path to generated API files
const generatedPath = path.join(__dirname, '../src/infrastructure/api/generated');

// Find all TypeScript files in the generated directory
const files = glob.sync(path.join(generatedPath, '**/*.ts'));

files.forEach(file => {
  let content = fs.readFileSync(file, 'utf8');
  
  // Remove the problematic URL import
  content = content.replace(/import { URL, URLSearchParams } from 'url';\n/g, '');
  content = content.replace(/import { URL, URLSearchParams } from "url";\n/g, '');
  
  // Also remove the @ts-ignore comment that precedes it
  content = content.replace(/\/\/ @ts-ignore\nimport { URL, URLSearchParams } from 'url';\n/g, '');
  content = content.replace(/\/\/ @ts-ignore\nimport { URL, URLSearchParams } from "url";\n/g, '');
  
  // Write the fixed content back
  fs.writeFileSync(file, content, 'utf8');
});

console.log(`Fixed imports in ${files.length} files`);