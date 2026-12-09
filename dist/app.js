'use strict';
const byId = id => document.getElementById(id);
const details = byId('details');
const status = byId('status');
const tileUrl = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
const attribution = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';
let category = 'All';
let selected;
let userMarker;
let map;
let layer;
let tileError = false;

if (window.L) {
  map = L.map('map', { maxZoom: 20 }).setView(centre, 16);
  L.tileLayer(tileUrl, {
    maxNativeZoom: 19, maxZoom: 20,
    attribution
  }).on('tileerror', () => {
    tileError = true;
    status.textContent = 'Some map tiles could not load. The directory and Google Maps links are available.';
  }).addTo(map);
  layer = L.layerGroup().addTo(map);
} else {
  status.textContent = 'The interactive map could not load. Use the directory and Google Maps links.';
  byId('reset').disabled = true;
  byId('locate').disabled = true;
}

function link(label, url) {
  const element = document.createElement('a');
  element.textContent = label;
  element.href = url;
  element.target = '_blank';
  element.rel = 'noopener';
  return element;
}

const collegeWordmarks = new Set(['caerse', 'cafst', 'colmas', 'colnas']);

function affiliationImage(place) {
  const code = (place.alias ?? '').toLowerCase();
  const hasWordmark = place.category === 'Academics' && collegeWordmarks.has(code);
  const image = document.createElement('img');
  image.src = hasWordmark ? 'logos/' + code + '.webp' : 'logos/crest.png';
  image.alt = hasWordmark ? place.name + ' logo' : 'MOUAU crest';
  image.className = hasWordmark ? 'affiliation college-wordmark' : 'affiliation';
  return image;
}

function show(place, scroll = false) {
  selected = place;
  details.replaceChildren();
  const close = document.createElement('button');
  close.type = 'button';
  close.className = 'close';
  close.textContent = 'Close';
  close.onclick = () => {
    details.hidden = true;
    selected = undefined;
    render();
    byId('search').focus();
  };
  const title = document.createElement('h2');
  title.textContent = place.name;
  const description = document.createElement('p');
  description.textContent = place.info;
  const query = encodeURIComponent(place.name + ', MOUAU, Umudike, Nigeria');
  const url = place.point && !place.approximate
    ? 'https://www.google.com/maps/dir/?api=1&destination=' + place.point.join(',')
    : 'https://www.google.com/maps/search/?api=1&query=' + query;
  details.append(close, affiliationImage(place), title, description, link(place.point && !place.approximate ? 'Get directions' : 'Search Google Maps', url), link('Source', place.source));
  if (place.point && !place.approximate) {
    const walk = document.createElement('button');
    walk.type = 'button';
    walk.textContent = 'Walk here';
    walk.onclick = () => openWalking(place.name, [place.point[1], place.point[0]]);
    details.append(walk);
  }
  details.hidden = false;
  if (place.point) map?.setView(place.point, 18);
  render();
  if (scroll && matchMedia('(max-width: 720px)').matches) details.scrollIntoView({ block: 'nearest' });
}

function render() {
  const term = byId('search').value.trim().toLowerCase();
  const visible = places.filter(place => (category === 'All' || place.category === category)
    && [place.name, place.alias, place.category].join(' ').toLowerCase().includes(term));
  byId('count').textContent = visible.length + (visible.length === 1 ? ' place' : ' places');
  byId('places').replaceChildren();
  layer?.clearLayers();
  for (const place of visible) {
    const row = document.createElement('button');
    row.type = 'button';
    row.className = 'place';
    row.setAttribute('aria-pressed', String(selected === place));
    const icon = affiliationImage(place);
    icon.alt = '';
    icon.loading = 'lazy';
    icon.className = 'place-icon';
    const title = document.createElement('span');
    title.textContent = place.name;
    const subtitle = document.createElement('small');
    subtitle.textContent = place.category + (place.approximate ? ' · Approximate pin' : place.point ? '' : ' · Directory only');
    title.append(subtitle);
    if (place.category === 'Academics' && collegeWordmarks.has((place.alias ?? '').toLowerCase())) {
      const wordmark = affiliationImage(place);
      wordmark.alt = '';
      wordmark.loading = 'lazy';
      title.append(wordmark);
    }
    row.append(icon, title);
    row.onclick = () => show(place, true);
    byId('places').append(row);
  }
  // Published campus and library coordinates overlap. Keep one visible pin when both are listed.
  const pinned = visible.filter(place => place.point);
  const pin = pinned.includes(selected) ? selected : pinned[0];
  if (layer && pin) {
    const icon = L.divIcon({ className: 'map-pin', html: '<img src="logos/crest.png" alt="">', iconSize: [34, 34] });
    L.marker(pin.point, { icon, title: pin.name, alt: pin.name }).addTo(layer).on('click', () => show(pin));
  }
}

for (const filter of ['All', ...new Set(places.map(place => place.category))]) {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = filter;
  button.setAttribute('aria-pressed', String(filter === category));
  button.onclick = () => {
    category = filter;
    for (const sibling of byId('filters').children) sibling.setAttribute('aria-pressed', String(sibling === button));
    render();
  };
  byId('filters').append(button);
}
byId('search').addEventListener('input', render);
byId('reset').onclick = () => {
  selected = undefined;
  details.hidden = true;
  map?.setView(centre, 16);
  render();
};
byId('locate').onclick = () => {
  if (!navigator.geolocation) {
    status.textContent = 'Location is unavailable in this browser.';
    return;
  }
  const locateButton = byId('locate');
  locateButton.disabled = true;
  status.textContent = 'Finding your location…';
  navigator.geolocation.getCurrentPosition(({ coords }) => {
    userMarker?.remove();
    userMarker = L.circleMarker([coords.latitude, coords.longitude], { radius: 8, color: '#1554b8', fillOpacity: 0.7 }).addTo(map);
    userMarker.bindTooltip('Your location');
    map.setView(userMarker.getLatLng(), 17);
    locateButton.disabled = false;
    status.textContent = tileError ? 'Some map tiles could not load.' : 'Your location is shown in blue.';
  }, () => {
    locateButton.disabled = false;
    status.textContent = 'Could not get your location. Check your browser permissions.';
  }, { timeout: 10000 });
};
render();

const mapTools = byId('map-tools');
const explore = byId('explore');
if (mapTools && explore) {
  const branches = ["Campus Access and Core Landmarks", "Academic Units", "Library System", "Student Accommodation", "Shared Event and Lecture Spaces", "Administrative and Operational Services", "Health and Clinical Support", "Research and Innovation Facilities"];
  const categories = ['Campus', 'Academics', 'Libraries', 'Hostels', 'Venues', 'Services', 'Health', 'Research & Innovation'];
  const outline = byId('directory-outline');
  explore.onclick = () => mapTools.showModal();
  for (const [index, name] of branches.entries()) {
    const filter = [...byId('filters').children].find(button => button.textContent === categories[index]);
    if (!filter) continue;
    const branch = document.createElement('button');
    branch.type = 'button';
    branch.textContent = name;
    branch.onclick = () => {
      mapTools.close();
      byId('search').value = '';
      filter.click();
      filter.focus();
    };
    outline.append(branch);
  }
}

const overview = byId('campus-overview');
overview.onclick = () => {
  byId('search').value = '';
  byId('filters').children[0].click();
  show(places[0], true);
  map?.setView(centre, 16);
};

const poster = byId('poster-preview');
const printPoster = byId('print-poster');
const posterStatus = byId('poster-status');
let posterMap;
byId('campus-poster').onclick = () => {
  poster.showModal();
  if (!window.L) {
    posterStatus.textContent = 'The poster map library is unavailable.';
    return;
  }
  if (posterMap) {
    posterMap.invalidateSize();
    return;
  }
  posterStatus.textContent = 'Loading the poster map…';
  posterMap = L.map('poster-map', {
    zoomControl: false, dragging: false, scrollWheelZoom: false, doubleClickZoom: false,
    boxZoom: false, keyboard: false, touchZoom: false
  }).setView(centre, 16);
  let loadedTiles = 0;
  let failedTiles = 0;
  L.tileLayer(tileUrl, { attribution })
    .on('tileload', () => { loadedTiles += 1; })
    .on('tileerror', () => { failedTiles += 1; })
    .on('load', () => {
      printPoster.disabled = loadedTiles === 0;
      posterStatus.textContent = failedTiles ? 'Some poster map tiles could not load.' : '';
    })
    .addTo(posterMap);
  const marker = L.divIcon({
    className: 'map-pin', html: '<img src="logos/crest.png" alt="">', iconSize: [34, 34]
  });
  L.marker(centre, { icon: marker, interactive: false, keyboard: false }).addTo(posterMap);
};
printPoster.onclick = () => window.print();

function openWalking(name, point) {
  document.dispatchEvent(new CustomEvent('walk:open', { detail: { name, point } }));
}

byId('open-walking').onclick = () => openWalking(places[0].name, [centre[1], centre[0]]);
let walkingPath;
document.addEventListener('walk:path', ({ detail }) => {
  if (!map) return;
  walkingPath?.remove();
  walkingPath = detail.length
    ? L.polyline(detail.map(([lng, lat]) => [lat, lng]), { color: '#0a704f', weight: 6 }).addTo(map)
    : undefined;
  if (walkingPath) map.fitBounds(walkingPath.getBounds(), { padding: [32, 32], maxZoom: 18 });
});
document.addEventListener('walk:pick', () => {
  if (!map) {
    status.textContent = 'The map is unavailable for choosing a pin.';
    return;
  }
  status.textContent = 'Tap the map where you want to walk, or press Escape to cancel.';
  const panel = byId('map');
  const cancel = event => {
    if (event.key !== 'Escape') return;
    map.off('click', pick);
    panel.removeEventListener('keydown', cancel);
    status.textContent = '';
  };
  const pick = ({ latlng }) => {
    panel.removeEventListener('keydown', cancel);
    status.textContent = '';
    openWalking('Selected map pin', [latlng.lng, latlng.lat]);
  };
  panel.focus();
  panel.addEventListener('keydown', cancel);
  map.once('click', pick);
});
