# SquareGPS Test - Vue 3 Map Application

A Vue 3 application with Vuetify UI for managing GPS markers on an interactive map using Leaflet.

## Features

- Interactive map with Leaflet
- Add/delete GPS markers by clicking on map
- Marker list with navigation
- Geocoding integration (geocode.maps.co)
- Multilingual support (Russian/English)
- Responsive design with Vuetify
- Comprehensive test suite

## Technologies

- Vue 3 with Composition API
- Vuetify 3 (Material Design)
- Leaflet maps
- Vue Router 4
- Vuex 4 state management
- Vue i18n for internationalization
- Vitest for testing
- Vite build tool

## Development

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Run tests
npm test

# Build for production
npm run build
```

## Deployment

This project is configured for automatic deployment to GitHub Pages:

1. Push to main branch triggers automatic deployment
2. Manual deployment: `npm run deploy`
3. Live site: https://v-anatoliik.github.io/squaregps-test

## Project Structure

```
src/
├── components/         # Vue components
├── router/            # Vue Router configuration
├── store/             # Vuex store
├── services/          # API services
├── plugins/           # Vue plugins (i18n)
├── assets/            # Static assets
└── tests/            # Test files
```

## API Integration

Uses geocode.maps.co for reverse geocoding when adding markers. Includes proper error handling for:
- No address found
- API failures
- Invalid coordinates