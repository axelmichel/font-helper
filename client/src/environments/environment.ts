export const environment = {
  production: false,
  API_URL: 'http://localhost:3000',
  REQUEST_TIMEOUT: 15000, // timeout for API requests (ms)
  REQUEST_DELAY: 2000,   // delay between 2 failed API requests (ms)
  ALLOW_FONTS_ACCEPTS: { 'ttf': '.ttf', 'woff': '.woff', 'woff2': '.woff2', 'eot': '.eot' },
};
