// Shared marker, popup, and GeoJSON helpers for the compact atlas maps.

// Helper functions
export function createIcon(url, size = [48, 48]) {
  return L.icon({
    iconUrl: url,
    iconSize: size,
    iconAnchor: [size[0] / 2, size[1] / 2],
    popupAnchor: [0, -size[1] / 2],
  });
}
export const createCampsitePopup = (date, hoursTravelled, mileage, milesPerHour, comments, campsite) => {
  return `
    <article class="campsite-popup">
      <div class="campsite-popup__frame">
        <h3 class="campsite-popup__title">${date}</h3>
        <p class="campsite-popup__subtitle">${campsite}</p>

        <div class="campsite-popup__details">
          <div class="campsite-popup__row">
            <span class="campsite-popup__label">Hours on the Road</span>
            <span class="campsite-popup__value">${hoursTravelled}</span>
          </div>
          <div class="campsite-popup__row">
            <span class="campsite-popup__label">Miles Traveled</span>
            <span class="campsite-popup__value">${mileage}</span>
          </div>
          <div class="campsite-popup__row">
            <span class="campsite-popup__label">Pace</span>
            <span class="campsite-popup__value">${milesPerHour} mph</span>
          </div>
        </div>

        <div class="campsite-popup__notes">
          <p class="campsite-popup__notes-label">Notes from the Road</p>
          <p class="campsite-popup__notes-text">${comments}</p>
        </div>
      </div>
    </article>
  `;
};
export const createGeographicPopup = (name, elvish_name, elvish_meaning, description, url) => {
  return `
    <article class="lore-popup lore-popup--geography">
      <div class="lore-popup__frame">
        <h3 class="lore-popup__title">${name}</h3>

        <div class="lore-popup__sections">
          <div class="lore-popup__section">
            <div class="lore-popup__section-title">Elvish Name</div>
            <div class="lore-popup__section-text">${elvish_name}</div>
          </div>
          <div class="lore-popup__section">
            <div class="lore-popup__section-title">Meaning</div>
            <div class="lore-popup__section-text">${elvish_meaning}</div>
          </div>
        </div>

        <div class="lore-popup__notes">
          <div class="lore-popup__section-title">Description</div>
          <div class="lore-popup__section-text">${description}</div>
        </div>

        <a class="lore-popup__link" href="${url}" target="_blank" rel="noopener noreferrer">Read the full entry</a>
      </div>
    </article>
  `;
};
export const createSettlementPopup = (name, description, url) => {
  return `
    <article class="lore-popup lore-popup--settlement">
      <div class="lore-popup__frame">
        <h3 class="lore-popup__title">${name}</h3>

        ${description ? `<div class="lore-popup__notes lore-popup__notes--scrollable">
          <p class="lore-popup__notes-text">${description}</p>
        </div>` : ''}

        ${url ? `<a class="lore-popup__link" href="${url}" target="_blank" rel="noopener noreferrer">Read the full entry</a>` : ''}
      </div>
    </article>
  `;
};

const campsitePopupOptions = {
  className: 'campsite-popup-shell',
  maxWidth: 520,
  autoPanPadding: [24, 24],
};

const lorePopupOptions = {
  className: 'lore-popup-shell',
  maxWidth: 760,
  autoPanPadding: [24, 24],
};
const MARKER_HOVER_CLASS = 'atlas-marker-icon--hover';
const MARKER_HOVER_BOUNCE_CLASS = 'atlas-marker-icon--hover-bounce';

const updateMarkerHoverState = (marker, isHovering = false) => {
  marker.setOpacity(isHovering ? 0.72 : 1);

  const markerElement = marker.getElement();

  if (!markerElement) {
    return;
  }

  markerElement.classList.add('atlas-marker-icon');
  markerElement.style.opacity = isHovering ? '0.72' : '1';

  if (!isHovering) {
    markerElement.classList.remove(MARKER_HOVER_CLASS, MARKER_HOVER_BOUNCE_CLASS);
    return;
  }

  markerElement.classList.add(MARKER_HOVER_CLASS);
  markerElement.classList.remove(MARKER_HOVER_BOUNCE_CLASS);
  void markerElement.offsetWidth;
  markerElement.classList.add(MARKER_HOVER_BOUNCE_CLASS);
};

const attachMarkerHoverAnimation = (marker) => {
  marker.on('add', () => {
    updateMarkerHoverState(marker, false);
  });

  marker.on('mouseover', () => {
    updateMarkerHoverState(marker, true);
  });

  marker.on('mouseout', () => {
    updateMarkerHoverState(marker, false);
  });

  marker.on('remove', () => {
    updateMarkerHoverState(marker, false);
  });
};

const announceLayerChange = (source, enabled) => {
  document.dispatchEvent(new CustomEvent('atlas:layerchange', {
    detail: { source, enabled }
  }));
};

// Checkbox listener functions
export const MarkerListeners = (checkboxId, markers, map) => {
  const checkbox = document.getElementById(checkboxId);

  if (!checkbox) {
    console.error(`Checkbox with ID "${checkboxId}" not found in the DOM.`);
    return; // Exit the function early
  }

  const markersArray = Array.isArray(markers) ? markers : Object.values(markers);

  const toggleMarkers = (event) => {
    let changed = false;

    markersArray.forEach((marker) => {
      if (checkbox.checked && !map.hasLayer(marker)) {
        marker.addTo(map);
        changed = true;
      } else if (!checkbox.checked && map.hasLayer(marker)) {
        map.removeLayer(marker);
        changed = true;
      }
    });

    if (event && changed) {
      announceLayerChange(checkboxId, checkbox.checked);
    }
  };

  checkbox.addEventListener('change', toggleMarkers);
  toggleMarkers();
};
export const PathListeners = (items, map) => {
  Object.keys(items).forEach((key) => {
    const checkbox = document.getElementById(`${key}Checkbox`);
    if (checkbox) {
      checkbox.addEventListener('change', (event) => {
        let changed = false;

        if (event.target.checked) {
          // Add the item (polygon or polyline) to the map when checkbox is checked
          if (!map.hasLayer(items[key])) {
            items[key].addTo(map);
            changed = true;
          }
        } else if (map.hasLayer(items[key])) {
          // Remove the item (polygon or polyline) from the map when checkbox is unchecked
          map.removeLayer(items[key]);
          changed = true;
        }

        if (changed) {
          announceLayerChange(key, event.target.checked);
        }
      });
    }
  });
};

// Campsites and Settlements function
export const createMarkers = (locations, campsite = 'no') => {
  return new Promise((resolve) => {
    const markers = Object.keys(locations).reduce((acc, key) => {
      const { coords, icon, popup, title } = locations[key];
      const popupOptions = campsite == 'campsite'
        ? campsitePopupOptions
        : lorePopupOptions;
      const marker = L.marker(coords, { icon, ...(title ? { title, alt: title } : {}) })
        .bindPopup(popup, { ...popupOptions });
      attachMarkerHoverAnimation(marker);

      if (campsite == 'campsite') {
        marker.on('mouseover', () => marker.openPopup());
        marker.on('mouseout', () => marker.closePopup());
      }

      acc[key] = marker;
      return acc;
    }, {});

    resolve(markers); // Resolve the promise with the created markers
  });
};

// Paths and Geographic Features function
export const createGeographicShape = async (geographic_data, geojsonBaseUrl) => {
  if (!geojsonBaseUrl) {
    throw new Error('A GeoJSON base URL is required to create geographic shapes.');
  }

  const polygons = {};
  const promises = Object.keys(geographic_data).map(async (key) => {
    const { pathName, color, name, PopupContent, tolerance, weight } = geographic_data[key];
    const geojsonPath = new URL(`${pathName}.geojson`, geojsonBaseUrl);

    try {
      const response = await fetch(geojsonPath);
      if (!response.ok) {
        throw new Error(`Failed to load ${geojsonPath} (${response.status})`);
      }
      const data = await response.json();
      
      // Create the polygon using the GeoJSON data
      const polygon = L.geoJSON(data, {
        style: {
          color,
          weight: weight ?? 5,
          fillOpacity: 0.5,
        },
        clickTolerance: tolerance,
        onEachFeature: (feature, layer) => {
          // Create a tooltip but do not bind it statically
          const tooltip = L.tooltip({
            permanent: false,
            className: "polygon-label",
            direction: "center",
            offset: L.point(0, 0) // Prevent offset issues
          });

          layer.on('mousemove', (e) => {
            tooltip.setLatLng(e.latlng).setContent(name);
            if (!layer._map.hasLayer(tooltip)) {
              tooltip.addTo(layer._map);
            }
          });

          layer.on('mouseout', () => {
            if (layer._map.hasLayer(tooltip)) {
              layer._map.removeLayer(tooltip);
            }
          });

          // Add click event
          layer.on('click', (e) => {
            const popup = L.popup({ ...lorePopupOptions })
              .setLatLng(e.latlng)
              .setContent(PopupContent || `Name: ${name}`);
            popup.openOn(layer._map);
          });
        }
      });
    
      // Store the polygon in the polygons object
      polygons[key] = polygon;
    } catch (error) {
      console.error(`Error fetching data for ${key}:`, error);
    }
  });

  await Promise.all(promises); // Wait for all fetches to complete
  return polygons;
};



