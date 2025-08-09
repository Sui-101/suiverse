const fs = require('fs');
const path = require('path');
const glob = require('glob');

// API methods that should NOT have 'api' prefix (they remain as v1*)
const revertMappings = {
  // Articles API - these don't have 'api' prefix
  'apiV1ArticlesGet': 'v1ArticlesGet',
  'apiV1ArticlesPost': 'v1ArticlesPost',
  'apiV1ArticlesIdGet': 'v1ArticlesIdGet',
  'apiV1ArticlesIdPut': 'v1ArticlesIdPut',
  'apiV1ArticlesIdPatch': 'v1ArticlesIdPatch',
  'apiV1ArticlesIdDelete': 'v1ArticlesIdDelete',
  'apiV1ArticlesIdHeartPost': 'v1ArticlesIdHeartPost',
  'apiV1ArticlesIdUnheartPost': 'v1ArticlesIdUnheartPost',
  'apiV1ArticlesIdLikePost': 'v1ArticlesIdLikePost',
  'apiV1ArticlesIdLikeDelete': 'v1ArticlesIdLikeDelete',
  'apiV1ArticlesIdViewPost': 'v1ArticlesIdViewPost',
  'apiV1ArticlesIdStatsGet': 'v1ArticlesIdStatsGet',
  'apiV1ArticlesSlugSlugGet': 'v1ArticlesSlugSlugGet',
  'apiV1ArticlesStatusPatch': 'v1ArticlesIdStatusPatch',
  
  // Categories API
  'apiV1CategoriesGet': 'v1CategoriesGet',
  'apiV1CategoriesPost': 'v1CategoriesPost',
  'apiV1CategoriesIdGet': 'v1CategoriesIdGet',
  'apiV1CategoriesIdPut': 'v1CategoriesIdPut',
  'apiV1CategoriesIdPatch': 'v1CategoriesIdPatch',
  'apiV1CategoriesIdDelete': 'v1CategoriesIdDelete',
  
  // Projects API
  'apiV1ProjectsGet': 'v1ProjectsGet',
  'apiV1ProjectsPost': 'v1ProjectsPost',
  'apiV1ProjectsIdGet': 'v1ProjectsIdGet',
  'apiV1ProjectsIdPut': 'v1ProjectsIdPut',
  'apiV1ProjectsIdPatch': 'v1ProjectsIdPatch',
  'apiV1ProjectsIdDelete': 'v1ProjectsIdDelete',
  
  // Auth API
  'apiV1AuthLoginPost': 'v1AuthLoginPost',
  'apiV1AuthRegisterPost': 'v1AuthRegisterPost',
  'apiV1AuthVerifyEmailPost': 'v1AuthVerifyEmailPost',
  'apiV1AuthResendVerificationPost': 'v1AuthResendVerificationPost',
  'apiV1AuthRefreshPost': 'v1AuthRefreshPost',
  'apiV1AuthTwitterSyncPost': 'v1AuthTwitterSyncPost',
  
  // Collections API
  'apiV1CollectionsGet': 'v1CollectionsGet',
  'apiV1CollectionsPost': 'v1CollectionsPost',
  'apiV1CollectionsIdGet': 'v1CollectionsIdGet',
  'apiV1CollectionsIdPut': 'v1CollectionsIdPut',
  'apiV1CollectionsIdDelete': 'v1CollectionsIdDelete',
  
  // Organizations API
  'apiV1OrganizationsGet': 'v1OrganizationsGet',
  'apiV1OrganizationsPost': 'v1OrganizationsPost',
  'apiV1OrganizationsIdGet': 'v1OrganizationsIdGet',
  'apiV1OrganizationsIdPut': 'v1OrganizationsIdPut',
  'apiV1OrganizationsIdDelete': 'v1OrganizationsIdDelete',
  
  // Certifications API
  'apiV1CertificationsGet': 'v1CertificationsGet',
  'apiV1CertificationsPost': 'v1CertificationsPost',
  'apiV1CertificationsIdGet': 'v1CertificationsIdGet',
  
  // Exams API
  'apiV1ExamsGet': 'v1ExamsGet',
  'apiV1ExamsPost': 'v1ExamsPost',
  'apiV1ExamsIdGet': 'v1ExamsIdGet',
  
  // Quizzes API
  'apiV1QuizzesGet': 'v1QuizzesGet',
  'apiV1QuizzesPost': 'v1QuizzesPost',
  'apiV1QuizzesIdGet': 'v1QuizzesIdGet',
  
  // Topic Graph API
  'apiV1TopicGraphGet': 'v1TopicGraphGet',
  
  // Wallets API
  'apiV1WalletsGet': 'v1WalletsGet',
  'apiV1WalletsConnectPost': 'v1WalletsConnectPost',
};

// Find all TypeScript/TSX files
const files = glob.sync('**/*.{ts,tsx}', {
  ignore: [
    'node_modules/**',
    'src/infrastructure/api/generated/**',
    '.next/**',
    'scripts/**'
  ]
});

console.log(`Found ${files.length} files to process`);

let totalReplacements = 0;

files.forEach(file => {
  const filePath = path.resolve(file);
  let content = fs.readFileSync(filePath, 'utf8');
  let hasChanges = false;
  
  // Replace each API method
  Object.entries(revertMappings).forEach(([wrongMethod, correctMethod]) => {
    // Match method calls with . prefix (e.g., articlesApi.apiV1ArticlesGet)
    const regex = new RegExp(`\\.${wrongMethod}\\b`, 'g');
    const matches = content.match(regex);
    
    if (matches) {
      content = content.replace(regex, `.${correctMethod}`);
      hasChanges = true;
      totalReplacements += matches.length;
      console.log(`  ${file}: Reverted ${matches.length} occurrences of ${wrongMethod} back to ${correctMethod}`);
    }
  });
  
  if (hasChanges) {
    fs.writeFileSync(filePath, content, 'utf8');
    console.log(`✓ Fixed ${file}`);
  }
});

console.log(`\nCompleted! Total fixes: ${totalReplacements}`);