# MOUAU Campus Map

A searchable campus directory and interactive map for Michael Okpara University of Agriculture, Umudike. Includes a campus overview, category browsing, and a printable campus poster.

## Run locally

From the repository root, run `python -m http.server 8000 --directory dist` and open `http://localhost:8000`. The application uses Leaflet and OpenStreetMap tiles, which require internet access.

The directory data is in `dist/directory.js`. Entries without verified coordinates link to a place search.
