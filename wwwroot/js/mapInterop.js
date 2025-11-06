// File: wwwroot/js/mapInterop.js
// Azure Maps Web Control and Services SDK must be available globally as `atlas`.

let map;
let datasource;                 // Player/current position marker
let pathDataSource;             // Historical polylines (previous legs) - blue
let currentPathDataSource;      // Current leg polyline - agritech green
let currentPathLayer;
let destinationDataSource;      // --- CHANGE: Added data source for the destination pin ---

let searchURL;                  // Azure Maps Search client
let routeURL;                   // Azure Maps Directions client
let subscriptionKey;

export function initMap(containerId, authKey, centerLon, centerLat, dotnetHelper) {
    subscriptionKey = authKey;

    const credential = new atlas.service.SubscriptionKeyCredential(subscriptionKey);
    const pipeline = atlas.service.MapsURL.newPipeline(credential);
    searchURL = new atlas.service.SearchURL(pipeline);
    routeURL  = new atlas.service.RouteURL(pipeline);

    map = new atlas.Map(containerId, {
        center: [centerLon, centerLat],
        zoom: 14,
        view: 'Auto',
        authOptions: { authType: 'subscriptionKey', subscriptionKey: authKey }
    });

    map.events.add('ready', function () {
        map.controls.add(new atlas.control.StyleControl({ mapStyles: 'all' }), { position: 'top-right' });
        map.controls.add(new atlas.control.ZoomControl(), { position: 'top-right' });

        datasource = new atlas.source.DataSource();
        map.sources.add(datasource);
        map.layers.add(new atlas.layer.SymbolLayer(datasource, null, {
            iconOptions: { image: 'pin-red', allowOverlap: true }
        }));

        pathDataSource = new atlas.source.DataSource();
        map.sources.add(pathDataSource);
        // --- CHANGE START ---
        map.layers.add(new atlas.layer.LineLayer(pathDataSource, null, {
            strokeColor: '#007bff', // Changed from pink to blue
            strokeWidth: 5,
            lineJoin: 'round',
            lineCap: 'round'
        }));
        // --- CHANGE END ---

        currentPathDataSource = new atlas.source.DataSource();
        map.sources.add(currentPathDataSource);
        currentPathLayer = new atlas.layer.LineLayer(currentPathDataSource, null, {
            strokeColor: '#28a745',
            strokeWidth: 6,
            lineJoin: 'round',
            lineCap: 'round'
        });
        map.layers.add(currentPathLayer);
        
        // --- CHANGE START: Initialize the destination pin layer ---
        destinationDataSource = new atlas.source.DataSource();
        map.sources.add(destinationDataSource);
        map.layers.add(new atlas.layer.SymbolLayer(destinationDataSource, null, {
            iconOptions: { 
                image: 'pin-green', 
                allowOverlap: true,
                anchor: 'bottom', // Ensures the tip of the pin is at the exact coordinate
                size: 0.9 
            }
        }));
        // --- CHANGE END ---

        map.events.add('click', function (e) {
            updatePlayerMarker(e.position);
            dotnetHelper.invokeMethodAsync('OnMapClick', e.position[0], e.position[1]);
        });

        document.addEventListener('keydown', (e) => {
            if ((e.code === 'Space' || e.code === 'Enter') && document.fullscreenElement === map.getMapContainer()) {
                e.preventDefault();
                dotnetHelper.invokeMethodAsync('ExecuteRandomMoveAsync');
            }
        });
    });
}

// --- CHANGE START: Add a new function to update the destination pin ---
export function updateDestinationMarker(position) {
    if (!destinationDataSource) return;
    destinationDataSource.clear();

    // Only add a new pin if a valid position is provided
    if (position && position.length === 2) {
        destinationDataSource.add(new atlas.data.Feature(new atlas.data.Point(position)));
    }
}
// --- CHANGE END ---

export function updatePlayerMarker(position) {
    if (!map || !datasource) return;
    datasource.clear();
    datasource.add(new atlas.data.Feature(new atlas.data.Point(position)));
    map.setCamera({ center: position });
}

function formatInstructionText(inst) {
    const man = (inst.maneuver || '').toUpperCase();
    const street = inst.streetName || '';
    const dist = (inst.routeOffsetInMeters != null) ? `${Math.round(inst.routeOffsetInMeters)} m` : '';
    return `${man}${street ? ' on ' + street : ''}${dist ? ' (' + dist + ')' : ''}`;
}

export async function drawPath(legId, start, end) {
    if (!pathDataSource || !routeURL) return;
    // --- CHANGE START: Add error handling for network requests ---
    try {
        const routeResult = await routeURL.calculateRouteDirections(atlas.service.Aborter.timeout(3000), [start, end], { instructionsType: 'tagged' });
        if (routeResult?.routes?.length) {
            const positions = routeResult.routes[0].legs[0].points.map(p => [p.longitude, p.latitude]);
            if (currentPathDataSource) {
                currentPathDataSource.clear();
                currentPathDataSource.add(new atlas.data.Feature(new atlas.data.LineString(positions), { id: `current-${legId}` }));
            }
            pathDataSource.add(new atlas.data.Feature(new atlas.data.LineString(positions), { id: legId }));
        }
    } catch (e) {
        console.error("Failed to draw path, likely due to a network error:", e);
    }
    // --- CHANGE END ---
}

export async function findNearestRoad(lon, lat) {
    try {
        const response = await routeURL.calculateRouteDirections(atlas.service.Aborter.timeout(3000), [[lon, lat], [lon + 0.0001, lat + 0.0001]], { instructionsType: 'tagged' });
        if (response?.routes?.length) {
            const snappedPoint = response.routes[0].legs[0].points[0];
            return [snappedPoint.longitude, snappedPoint.latitude];
        }
        return null;
    } catch (e) { console.error("Error finding nearest road:", e); return null; }
}

export async function searchLocation(query, dotnetHelper) {
    if (!searchURL) return;
    try {
        const response = await searchURL.searchAddress(atlas.service.Aborter.timeout(3000), query);
        if (response?.results?.length) {
            const firstResult = response.results[0];
            const position = [firstResult.position.lon, firstResult.position.lat];
            if (firstResult.bbox) { map.setCamera({ bounds: firstResult.bbox, padding: 40 }); }
            else { map.setCamera({ center: position, zoom: 15 }); }
            updatePlayerMarker(position);
            dotnetHelper.invokeMethodAsync('SetStartLocationFromSearch', position[0], position[1]);
        } else { alert(`No results found for "${query}"`); }
    } catch (e) { console.error("Error during search:", e); alert("An error occurred while searching."); }
}

export function computeBearingDegrees(lon1, lat1, lon2, lat2) {
    const φ1 = lat1 * Math.PI / 180, φ2 = lat2 * Math.PI / 180;
    const λ1 = lon1 * Math.PI / 180, λ2 = lon2 * Math.PI / 180;
    const Δλ = λ2 - λ1;
    const y = Math.sin(Δλ) * Math.cos(φ2);
    const x = Math.cos(φ1) * Math.sin(φ2) - Math.sin(φ1) * Math.cos(φ2) * Math.cos(Δλ);
    let θ = Math.atan2(y, x) * 180 / Math.PI;
    if (θ < 0) θ += 360;
    return Math.round(θ * 10) / 10;
}

export async function calculateRouteToRandomDestination(startLon, startLat) {
    if (!map || !routeURL) return [];

    const bounds = map.getCamera().bounds;
    if (!bounds) {
        console.error("Map bounds not available to determine a random destination.");
        return [];
    }

    // Generate a random point within the current map view
    const lonRange = bounds[2] - bounds[0];
    const latRange = bounds[3] - bounds[1];
    const randomLon = bounds[0] + Math.random() * lonRange;
    const randomLat = bounds[1] + Math.random() * latRange;
    const randomDestination = [randomLon, randomLat];

    let routeResponse;
    try {
        routeResponse = await routeURL.calculateRouteDirections(atlas.service.Aborter.timeout(5000), [[startLon, startLat], randomDestination], {
            instructionsType: 'tagged',
            travelMode: 'car'
        });
    } catch (e) {
        console.error("Failed to calculate route to random destination:", e);
        return []; // Return empty on network or API error
    }

    if (!routeResponse?.routes?.length) {
        console.log("No route found to the random destination.");
        return [];
    }
    
    const instructions = routeResponse.routes[0].guidance?.instructions ?? routeResponse.routes[0].legs?.[0]?.instructions;
    if (!instructions) {
        console.log("Route found, but it contains no instructions.");
        return [];
    }

    const routeSteps = [];
    for (let i = 0; i < instructions.length; i++) {
        const inst = instructions[i];
        const pt = inst.point;
        routeSteps.push({
            longitude: pt.longitude,
            latitude: pt.latitude,
            instruction: formatInstructionText(inst)
        });
    }
    
    // Remove the initial "DEPART" instruction if it exists, as it's not a move.
    if (routeSteps.length > 0 && (routeSteps[0].instruction || '').toUpperCase().startsWith('DEPART')) {
        routeSteps.shift();
    }

    return routeSteps;
}

export function recenterAndFitJourney(allCoordinates) {
    if (!map || !allCoordinates || allCoordinates.length < 2) {
        if (allCoordinates?.length === 1) map.setCamera({ center: allCoordinates[0], zoom: 14 });
        return;
    }
    try {
        const bbox = atlas.data.BoundingBox.fromPositions(allCoordinates);
        if (bbox) map.setCamera({ bounds: bbox, padding: 80, maxZoom: 18 });
    } catch (e) { console.error("Error creating bounding box for journey:", e); }
}

export function toggleFullscreen(containerId) {
    try {
        if (!document.fullscreenElement) {
            document.getElementById(containerId)?.requestFullscreen().catch(err => console.error("Fullscreen request failed:", err));
        } else {
            document.exitFullscreen?.();
        }
    } catch (e) { console.error("Fullscreen toggle error:", e); }
}