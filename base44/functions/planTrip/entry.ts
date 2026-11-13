import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

const call = (base44, opts) => base44.asServiceRole.connectors.callApi('google_maps', { method: 'GET', ...opts });
const seconds = (d) => parseInt(String(d || '0').replace('s', ''), 10) || 0;

export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { lat, lng, address } = await req.json().catch(() => ({}));
    const hasCoords = Number.isFinite(lat) && Number.isFinite(lng);
    const cleanAddress = typeof address === 'string' ? address.trim().slice(0, 200) : '';
    if (!hasCoords && !cleanAddress) return Response.json({ error: 'Ubicación requerida' }, { status: 400 });
    const origin = hasCoords ? { location: { latLng: { latitude: lat, longitude: lng } } } : { address: cleanAddress };

    const campuses = (await base44.asServiceRole.entities.Campus.filter({ status: 'active' }, { limit: 10 })).items
      .filter((c) => c.address);
    if (!campuses.length) return Response.json({ error: 'No hay sedes con dirección' }, { status: 404 });

    // One traffic-aware route per campus to find the closest by drive time.
    const routes = await Promise.allSettled(campuses.map((c) => call(base44, {
      method: 'POST', host: 'routes', path: '/directions/v2:computeRoutes',
      query: { fields: 'routes.duration,routes.staticDuration,routes.distanceMeters,routes.polyline.encodedPolyline,routes.legs.endLocation' },
      body: { origin, destination: { address: c.address }, travelMode: 'DRIVE', routingPreference: 'TRAFFIC_AWARE', languageCode: 'es', units: 'IMPERIAL' },
    })));
    const options = routes.map((r, i) => {
      const route = r.status === 'fulfilled' && r.value?.success ? r.value.data?.routes?.[0] : null;
      if (!route) { console.error('route failed', campuses[i].name, r.status === 'fulfilled' ? JSON.stringify(r.value?.data) : r.reason); return null; }
      return { campus: campuses[i], route };
    }).filter(Boolean).sort((a, b) => seconds(a.route.duration) - seconds(b.route.duration));
    if (!options.length) return Response.json({ error: 'No pudimos calcular la ruta. Revisa la dirección.' }, { status: 400 });

    const { campus, route } = options[0];
    const end = route.legs?.[0]?.endLocation?.latLng;
    const dest = encodeURIComponent(campus.address);

    const [mapRes, svMeta, weatherRes] = await Promise.all([
      call(base44, { host: 'maps', path: '/maps/api/staticmap', query: {
        size: '640x360', scale: '2', path: `color:0x4F6B4Bff|weight:5|enc:${route.polyline?.encodedPolyline || ''}`,
        markers: `color:red|${campus.address}`,
      } }),
      call(base44, { host: 'maps', path: '/maps/api/streetview/metadata', query: { location: campus.address } }),
      end ? call(base44, { host: 'weather', path: '/v1/forecast/days:lookup', query: {
        'location.latitude': String(end.latitude), 'location.longitude': String(end.longitude), days: '7', unitsSystem: 'IMPERIAL', languageCode: 'es',
      } }) : Promise.resolve(null),
    ]);

    let streetView = null;
    if (svMeta?.data?.status === 'OK') {
      const sv = await call(base44, { host: 'maps', path: '/maps/api/streetview', query: { size: '640x320', location: campus.address, fov: '80' } });
      if (sv?.dataBase64) streetView = `data:${sv.contentType};base64,${sv.dataBase64}`;
    }

    const forecast = (weatherRes?.data?.forecastDays || []).map((d) => ({
      date: `${d.displayDate.year}-${String(d.displayDate.month).padStart(2, '0')}-${String(d.displayDate.day).padStart(2, '0')}`,
      condition: d.daytimeForecast?.weatherCondition?.description?.text || '',
      type: d.daytimeForecast?.weatherCondition?.type || '',
      icon: d.daytimeForecast?.weatherCondition?.iconBaseUri ? `${d.daytimeForecast.weatherCondition.iconBaseUri}.png` : null,
      max: d.maxTemperature?.degrees, min: d.minTemperature?.degrees,
      rain: d.daytimeForecast?.precipitation?.probability?.percent ?? 0,
    }));

    return Response.json({
      campus: { name: campus.name, address: campus.address },
      durationSec: seconds(route.duration),
      typicalSec: seconds(route.staticDuration),
      miles: Math.round(((route.distanceMeters || 0) / 1609.34) * 10) / 10,
      map: mapRes?.dataBase64 ? `data:${mapRes.contentType};base64,${mapRes.dataBase64}` : null,
      streetView,
      forecast,
      directionsUrl: `https://www.google.com/maps/dir/?api=1&destination=${dest}${hasCoords ? `&origin=${lat},${lng}` : ''}`,
    });
  } catch (error) {
    console.error('planTrip error', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}