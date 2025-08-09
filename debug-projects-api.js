// Debug script to check projectsApi
console.log('Testing projectsApi import...');

try {
  // Import using require since we're in a .js file
  const path = require('path');
  const fs = require('fs');
  
  // Check if the compiled files exist
  const apiPath = path.join(__dirname, 'src', 'infrastructure', 'api', 'index.ts');
  console.log('API file exists:', fs.existsSync(apiPath));
  
  // Try to import using dynamic import
  (async () => {
    try {
      const api = await import('./src/infrastructure/api/index.ts');
      console.log('API import successful');
      console.log('projectsApi exists:', !!api.projectsApi);
      console.log('projectsApi type:', typeof api.projectsApi);
      
      if (api.projectsApi) {
        console.log('projectsApi proto:', Object.getOwnPropertyNames(Object.getPrototypeOf(api.projectsApi)));
        console.log('v1ProjectsIdGet exists:', !!api.projectsApi.v1ProjectsIdGet);
        console.log('v1ProjectsIdGet type:', typeof api.projectsApi.v1ProjectsIdGet);
      }
    } catch (error) {
      console.error('Dynamic import error:', error.message);
    }
  })();
  
} catch (error) {
  console.error('Error:', error.message);
}