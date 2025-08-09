const fs = require('fs');
const path = require('path');
const glob = require('glob');

// API method name mappings - add 'api' prefix to all v1 methods
const apiMethodMappings = {
  // Auth API
  'v1AuthLoginPost': 'apiV1AuthLoginPost',
  'v1AuthRegisterPost': 'apiV1AuthRegisterPost',
  'v1AuthVerifyEmailPost': 'apiV1AuthVerifyEmailPost',
  'v1AuthResendVerificationPost': 'apiV1AuthResendVerificationPost',
  'v1AuthRefreshPost': 'apiV1AuthRefreshPost',
  'v1AuthTwitterSyncPost': 'apiV1AuthTwitterSyncPost',
  
  // Articles API
  'v1ArticlesGet': 'apiV1ArticlesGet',
  'v1ArticlesPost': 'apiV1ArticlesPost',
  'v1ArticlesIdGet': 'apiV1ArticlesIdGet',
  'v1ArticlesIdPut': 'apiV1ArticlesIdPut',
  'v1ArticlesIdPatch': 'apiV1ArticlesIdPatch',
  'v1ArticlesIdDelete': 'apiV1ArticlesIdDelete',
  'v1ArticlesIdHeartPost': 'apiV1ArticlesIdHeartPost',
  'v1ArticlesIdUnheartPost': 'apiV1ArticlesIdUnheartPost',
  'v1ArticlesIdLikePost': 'apiV1ArticlesIdLikePost',
  'v1ArticlesIdLikeDelete': 'apiV1ArticlesIdLikeDelete',
  'v1ArticlesIdViewPost': 'apiV1ArticlesIdViewPost',
  'v1ArticlesIdStatsGet': 'apiV1ArticlesIdStatsGet',
  'v1ArticlesSlugSlugGet': 'apiV1ArticlesSlugSlugGet',
  'v1ArticlesStatusPatch': 'apiV1ArticlesStatusPatch',
  
  // Categories API
  'v1CategoriesGet': 'apiV1CategoriesGet',
  'v1CategoriesPost': 'apiV1CategoriesPost',
  'v1CategoriesIdGet': 'apiV1CategoriesIdGet',
  'v1CategoriesIdPut': 'apiV1CategoriesIdPut',
  'v1CategoriesIdPatch': 'apiV1CategoriesIdPatch',
  'v1CategoriesIdDelete': 'apiV1CategoriesIdDelete',
  
  // Projects API
  'v1ProjectsGet': 'apiV1ProjectsGet',
  'v1ProjectsPost': 'apiV1ProjectsPost',
  'v1ProjectsIdGet': 'apiV1ProjectsIdGet',
  'v1ProjectsIdPut': 'apiV1ProjectsIdPut',
  'v1ProjectsIdPatch': 'apiV1ProjectsIdPatch',
  'v1ProjectsIdDelete': 'apiV1ProjectsIdDelete',
  
  // Users API
  'v1UsersGet': 'apiV1UsersGet',
  'v1UsersIdGet': 'apiV1UsersIdGet',
  'v1UsersMeGet': 'apiV1UsersMeGet',
  'v1UsersMePatch': 'apiV1UsersMePatch',
  'v1UsersMeProfileGet': 'apiV1UsersMeProfileGet',
  'v1UsersMeProfilePatch': 'apiV1UsersMeProfilePatch',
  'v1UsersIdArticlesGet': 'apiV1UsersIdArticlesGet',
  'v1UsersIdProjectsGet': 'apiV1UsersIdProjectsGet',
  'v1UsersIdPointsGet': 'apiV1UsersIdPointsGet',
  'v1UsersSearchGet': 'apiV1UsersSearchGet',
  
  // User Preferences API
  'v1UsersMePreferencesGet': 'apiV1UsersMePreferencesGet',
  'v1UsersMePreferencesPatch': 'apiV1UsersMePreferencesPatch',
  'v1UsersMePreferencesDelete': 'apiV1UsersMePreferencesDelete',
  
  // Collections API
  'v1CollectionsGet': 'apiV1CollectionsGet',
  'v1CollectionsPost': 'apiV1CollectionsPost',
  'v1CollectionsIdGet': 'apiV1CollectionsIdGet',
  'v1CollectionsIdPut': 'apiV1CollectionsIdPut',
  'v1CollectionsIdDelete': 'apiV1CollectionsIdDelete',
  
  // Organizations API
  'v1OrganizationsGet': 'apiV1OrganizationsGet',
  'v1OrganizationsPost': 'apiV1OrganizationsPost',
  'v1OrganizationsIdGet': 'apiV1OrganizationsIdGet',
  'v1OrganizationsIdPut': 'apiV1OrganizationsIdPut',
  'v1OrganizationsIdDelete': 'apiV1OrganizationsIdDelete',
  
  // Certifications API
  'v1CertificationsGet': 'apiV1CertificationsGet',
  'v1CertificationsPost': 'apiV1CertificationsPost',
  'v1CertificationsIdGet': 'apiV1CertificationsIdGet',
  
  // Exams API
  'v1ExamsGet': 'apiV1ExamsGet',
  'v1ExamsPost': 'apiV1ExamsPost',
  'v1ExamsIdGet': 'apiV1ExamsIdGet',
  
  // Points API
  'v1PointsTransactionsGet': 'apiV1PointsTransactionsGet',
  'v1PointsBalanceGet': 'apiV1PointsBalanceGet',
  
  // Quizzes API
  'v1QuizzesGet': 'apiV1QuizzesGet',
  'v1QuizzesPost': 'apiV1QuizzesPost',
  'v1QuizzesIdGet': 'apiV1QuizzesIdGet',
  
  // Topic Graph API
  'v1TopicGraphGet': 'apiV1TopicGraphGet',
  
  // Twitter Users API
  'v1TwitterUsersGet': 'apiV1TwitterUsersGet',
  
  // Wallets API
  'v1WalletsGet': 'apiV1WalletsGet',
  'v1WalletsConnectPost': 'apiV1WalletsConnectPost',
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
  Object.entries(apiMethodMappings).forEach(([oldMethod, newMethod]) => {
    // Match method calls with . prefix (e.g., articlesApi.v1ArticlesGet)
    const regex = new RegExp(`\\.${oldMethod}\\b`, 'g');
    const matches = content.match(regex);
    
    if (matches) {
      content = content.replace(regex, `.${newMethod}`);
      hasChanges = true;
      totalReplacements += matches.length;
      console.log(`  ${file}: Replaced ${matches.length} occurrences of ${oldMethod} with ${newMethod}`);
    }
  });
  
  if (hasChanges) {
    fs.writeFileSync(filePath, content, 'utf8');
    console.log(`✓ Updated ${file}`);
  }
});

console.log(`\nCompleted! Total replacements: ${totalReplacements}`);