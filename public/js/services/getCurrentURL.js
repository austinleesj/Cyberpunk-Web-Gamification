//=====================================================================================
// GET CURRENT URL
// This function dynamically gets the current server URL so API calls work
// in both development (localhost) and production environments
//=====================================================================================

// Construct the base URL from current window location
// Example: http://localhost:3000 or https://myapp.com
const currentUrl = window.location.protocol + "//" + window.location.host;

console.log("currentUrl:", currentUrl);
