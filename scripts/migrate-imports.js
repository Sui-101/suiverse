#!/usr/bin/env node

/**
 * Migration Script - Replace Legacy Imports
 * 
 * This script helps migrate legacy imports to clean architecture imports
 */

const fs = require('fs');
const path = require('path');
const glob = require('glob');

// Import mappings
const importMappings = {
  // Hooks
  '@/presentation/hooks/auth/useAuth': '@/src/presentation/providers',
  'useAuth': 'useCurrentUser',
  
  // API
  '@/lib/api/client': '@/src/infrastructure/adapters/LegacyApiAdapter',
  'api': 'legacyApiAdapter',
  
  // Components
  'ProfileDashboard': 'CleanProfileDashboard',
  'AdminDashboard': 'CleanAdminDashboard',
  'FeaturedArticles': 'CleanFeaturedArticles',
  'HeroSection': 'CleanHeroSection',
  'CertificationPreview': 'CleanCertificationPreview',
  'ProjectShowcase': 'CleanProjectShowcase',
  'StatsSection': 'CleanStatsSection',
  'CertificationDashboard': 'CleanCertificationDashboard',
  'Leaderboard': 'CleanLeaderboard',
  
  // Pages
  '/page': '/CleanPage',
};

// Files to process
const filesToProcess = [
  'app/**/page.tsx',
  'app/**/page.ts',
  'components/**/*.tsx',
  'components/**/*.ts',
];

// Files to exclude
const excludePatterns = [
  '**/node_modules/**',
  '**/dist/**',
  '**/build/**',
  '**/*.test.*',
  '**/*.spec.*',
  '**/Clean*.tsx', // Don't process already migrated files
];

function processFile(filePath) {
  console.log(`Processing: ${filePath}`);
  
  let content = fs.readFileSync(filePath, 'utf8');
  let modified = false;
  
  // Replace imports
  Object.entries(importMappings).forEach(([oldImport, newImport]) => {
    if (content.includes(oldImport)) {
      content = content.replace(new RegExp(oldImport, 'g'), newImport);
      modified = true;
    }
  });
  
  // Replace specific patterns
  const replacements = [
    // useAuth hook usage
    {
      pattern: /const\s*{\s*auth[^}]*}\s*=\s*useAuth\(\)/g,
      replacement: 'const { user, isAuthenticated } = useCurrentUser()'
    },
    // auth?.user checks
    {
      pattern: /auth\?\.user/g,
      replacement: 'user'
    },
    // auth.user checks
    {
      pattern: /auth\.user/g,
      replacement: 'user'
    },
    // !auth checks
    {
      pattern: /!auth(\s|$)/g,
      replacement: '!isAuthenticated$1'
    },
  ];
  
  replacements.forEach(({ pattern, replacement }) => {
    if (pattern.test(content)) {
      content = content.replace(pattern, replacement);
      modified = true;
    }
  });
  
  if (modified) {
    // Create backup
    const backupPath = filePath + '.backup';
    fs.writeFileSync(backupPath, fs.readFileSync(filePath));
    
    // Write modified content
    fs.writeFileSync(filePath, content);
    console.log(`✓ Updated: ${filePath}`);
    console.log(`  Backup saved to: ${backupPath}`);
  } else {
    console.log(`  No changes needed`);
  }
}

function main() {
  console.log('Starting import migration...\n');
  
  const files = [];
  
  // Collect all files to process
  filesToProcess.forEach(pattern => {
    const matches = glob.sync(pattern, {
      ignore: excludePatterns,
      nodir: true,
    });
    files.push(...matches);
  });
  
  console.log(`Found ${files.length} files to process\n`);
  
  // Process each file
  files.forEach(processFile);
  
  console.log('\nMigration complete!');
  console.log('\nNext steps:');
  console.log('1. Review the changes made by this script');
  console.log('2. Test the application thoroughly');
  console.log('3. Remove backup files once confirmed working');
  console.log('4. Update any remaining manual imports');
}

// Run the migration
main();