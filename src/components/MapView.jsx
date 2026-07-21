import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Circle, Marker, Popup, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { ExternalLink } from 'lucide-react';

// Fix default leaflet icon issues in bundlers
delete L.Icon.Default.prototype._getIconUrl;

// Custom Center Pin Icon
const createCenterIcon = () =>
  L.divIcon({
    className: 'custom-center-marker',
    html: `
      <div style="
        position: relative;
        width: 44px;
        height: 44px;
        display: flex;
        align-items: center;
        justify-content: center;
      ">
        <div style="
          position: absolute;
          width: 44px;
          height: 44px;
          background: rgba(239, 68, 68, 0.25);
          border-radius: 50%;
          animation: pulse 2s infinite;
        "></div>
        <div style="
          width: 26px;
          height: 26px;
          background: #ef4444;
          border: 3px solid #ffffff;
          border-radius: 50%;
          box-shadow: 0 4px 12px rgba(0,0,0,0.35);
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          font-weight: bold;
          font-size: 12px;
        ">📍</div>
      </div>
    `,
    iconSize: [44, 44],
    iconAnchor: [22, 22]
  });

// Custom Listing Marker Icon (Inside vs Outside search radius)
const createListingIcon = (price, isInside) => {
  const formattedPrice = Math.round(price / 10000) + '만';
  return L.divIcon({
    className: 'custom-listing-marker',
    html: `
      <div style="
        background: ${isInside ? '#0F172A' : '#64748B'};
        color: white;
        padding: 3px 8px;
        border-radius: 12px;
        font-size: 11px;
        font-weight: 800;
        box-shadow: ${isInside ? '0 3px 10px rgba(0,0,0,0.4)' : 'none'};
        border: 2px solid ${isInside ? '#38BDF8' : '#CBD5E1'};
        white-space: nowrap;
        transform: scale(${isInside ? 1.08 : 0.85});
        transition: all 0.2s ease;
      ">
        ₩${formattedPrice}
      </div>
    `,
    iconSize: [52, 26],
    iconAnchor: [26, 13]
  });
};

// Map Controller to respond smoothly to center updates
function MapController({ center, onCenterChange }) {
  const map = useMap();

  useEffect(() => {
    if (center) {
      map.setView([center.lat, center.lng], map.getZoom(), { animate: true });
    }
  }, [center, map]);

  useMapEvents({
    moveend: () => {
      const newCenter = map.getCenter();
      onCenterChange({ lat: newCenter.lat, lng: newCenter.lng });
    }
  });

  return null;
}

export default function MapView({ center, onCenterChange, listings = [], nearbyListings = [], radiusMeters = 500 }) {
  const nearbyIds = new Set(nearbyListings.map((item) => item.id));

  return (
    <div className="w-full h-full relative font-sans">
      <MapContainer
        center={[center.lat, center.lng]}
        zoom={14}
        scrollWheelZoom={true}
        className="w-full h-full rounded-2xl z-0"
        style={{ height: '100%', width: '100%', minHeight: '400px' }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
        />

        <MapController center={center} onCenterChange={onCenterChange} />

        {/* Selected Radius Circle */}
        <Circle
          center={[center.lat, center.lng]}
          radius={radiusMeters}
          pathOptions={{
            color: '#0284C7',
            fillColor: '#38BDF8',
            fillOpacity: 0.18,
            weight: 2.5,
            dashArray: '6, 6'
          }}
        />

        {/* Draggable Center Target Marker */}
        <Marker
          position={[center.lat, center.lng]}
          icon={createCenterIcon()}
          draggable={true}
          eventHandlers={{
            dragend: (e) => {
              const marker = e.target;
              const position = marker.getLatLng();
              onCenterChange({ lat: position.lat, lng: position.lng });
            }
          }}
        >
          <Popup>
            <div className="text-xs font-semibold p-1">
              📍 <span className="text-sky-600 font-bold">분석 핀 위치</span><br />
              지도를 클릭하거나 핀을 이동해보세요.
            </div>
          </Popup>
        </Marker>

        {/* Airbnb Listings Markers */}
        {listings.map((item) => {
          const isInside = nearbyIds.has(item.id);
          return (
            <Marker
              key={item.id}
              position={[item.latitude, item.longitude]}
              icon={createListingIcon(item.price, isInside)}
            >
              <Popup>
                <div className="p-1 min-w-[210px] max-w-[240px] font-sans">
                  {item.thumbnail && (
                    <img
                      src={item.thumbnail}
                      alt={item.title}
                      className="w-full h-24 object-cover rounded-lg mb-2 shadow-sm border border-slate-200"
                    />
                  )}
                  <div className="text-xs font-bold text-slate-900 leading-tight mb-1 truncate" title={item.title}>
                    {item.title}
                  </div>
                  <div className="text-[11px] text-slate-500 mb-2">
                    {item.room_type} · 방 {item.bedrooms}개 · {item.accommodates}인
                  </div>

                  <div className="flex justify-between items-center bg-slate-100 p-2 rounded-lg text-xs mb-2">
                    <div>
                      <span className="font-extrabold text-sky-700">₩{item.price.toLocaleString()}</span> /박
                    </div>
                    <div className="font-bold text-emerald-700">
                      가동률 {item.occupancy_rate}%
                    </div>
                  </div>

                  <div className="flex justify-between items-center text-[11px] text-slate-600 pt-1 border-t border-slate-200">
                    <span className="font-semibold text-amber-600 flex items-center gap-0.5">
                      ⭐ {item.review_scores_rating} ({item.number_of_reviews}개)
                    </span>
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-bold text-indigo-600 hover:underline flex items-center gap-0.5"
                    >
                      에어비앤비 <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>

      {/* Floating Center Guide Badge */}
      <div className="absolute top-4 left-4 z-10 bg-slate-900/90 backdrop-blur-md text-white px-3.5 py-2 rounded-xl text-xs font-semibold shadow-lg flex items-center gap-2 border border-slate-700/50">
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-sky-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2 w-2 bg-sky-500"></span>
        </span>
        <span>실시간 반경 {radiusMeters >= 1000 ? `${radiusMeters / 1000}km` : `${radiusMeters}m`} 데이터 분석</span>
      </div>
    </div>
  );
}
