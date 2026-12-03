'use client';

import { GoogleMap, Marker, useLoadScript } from '@react-google-maps/api';
import { useState, useEffect, useRef, useCallback } from 'react';
import { LocateFixed, Loader2 } from 'lucide-react';

const containerStyle = {
  width: '100%',
  height: '300px',
};

const defaultCenter = {
  lat: 21.1458, // Nagpur
  lng: 79.0882,
};

export default function GoogleMapPicker({ lat, lng, onSelect }) {
  const { isLoaded, loadError } = useLoadScript({
    googleMapsApiKey: 'AIzaSyBfBFN6L_HROTd-mS8QqUDRIqskkvHvFYk',
    libraries: ['places'],
  });

  const [position, setPosition] = useState(lat && lng ? { lat, lng } : null);
  const [mapCenter, setMapCenter] = useState(lat && lng ? { lat, lng } : defaultCenter);
  const [locating, setLocating] = useState(false);
  const [geoError, setGeoError] = useState('');
  const inputRef = useRef(null);
  const autocompleteRef = useRef(null);
  const mapRef = useRef(null);

  const markerPosition = lat && lng ? { lat, lng } : position;
  const activeCenter = lat && lng ? { lat, lng } : mapCenter;

  useEffect(() => {
    if (lat && lng && mapRef.current) {
      mapRef.current.panTo({ lat, lng });
    }
  }, [lat, lng]);

  const handleMapClick = useCallback(
    (event) => {
      const newPos = {
        lat: event.latLng.lat(),
        lng: event.latLng.lng(),
      };
      setPosition(newPos);
      setMapCenter(newPos);
      onSelect(newPos.lat, newPos.lng);
    },
    [onSelect]
  );

  useEffect(() => {
    if (isLoaded && window.google && inputRef.current) {
      autocompleteRef.current = new window.google.maps.places.Autocomplete(inputRef.current);
      autocompleteRef.current.addListener('place_changed', () => {
        const place = autocompleteRef.current.getPlace();
        if (place.geometry) {
          const location = place.geometry.location;
          const newLat = location.lat();
          const newLng = location.lng();
          const newPos = { lat: newLat, lng: newLng };
          setPosition(newPos);
          setMapCenter(newPos);
          onSelect(newLat, newLng);
        }
      });
    }
  }, [isLoaded, onSelect]);

  const handleGetCurrentLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setGeoError('Geolocation is not supported by your browser.');
      return;
    }
    setLocating(true);
    setGeoError('');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const newPos = {
          lat: Number(pos.coords.latitude.toFixed(6)),
          lng: Number(pos.coords.longitude.toFixed(6)),
        };
        setPosition(newPos);
        setMapCenter(newPos);
        if (mapRef.current) {
          mapRef.current.panTo(newPos);
          mapRef.current.setZoom(16);
        }
        onSelect(newPos.lat, newPos.lng);
        setLocating(false);
      },
      (err) => {
        setLocating(false);
        if (err.code === 1) {
          setGeoError('Location permission denied. Please allow location access.');
        } else if (err.code === 2) {
          setGeoError('Location unavailable. Check GPS or network connection.');
        } else {
          setGeoError('Timed out while fetching current location.');
        }
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  }, [onSelect]);

  if (loadError) return <div>Error loading maps</div>;
  if (!isLoaded) return <div>Loading map...</div>;

  return (
    <div className="mb-4">
      <div className="flex items-center justify-between gap-2 mb-2">
        <label className="block font-semibold">Search Location</label>
        <button
          type="button"
          onClick={handleGetCurrentLocation}
          disabled={locating}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-cyan-50 text-cyan-700 border border-cyan-200 hover:bg-cyan-100 transition-colors disabled:opacity-60 dark:bg-cyan-950/40 dark:text-cyan-300 dark:border-cyan-800"
        >
          {locating ? (
            <Loader2 size={14} className="animate-spin" />
          ) : (
            <LocateFixed size={14} />
          )}
          {locating ? 'Getting Location...' : 'Get Current Location'}
        </button>
      </div>
      {geoError && (
        <p className="text-xs text-rose-600 dark:text-rose-400 mb-2">{geoError}</p>
      )}
      <input
        ref={inputRef}
        type="text"
        placeholder="Search for a place"
        className="w-full p-2 border rounded mb-2"
      />
      <GoogleMap
        mapContainerStyle={containerStyle}
        center={activeCenter}
        zoom={13}
        onClick={handleMapClick}
        onLoad={(map) => (mapRef.current = map)}
      >
        {markerPosition && <Marker position={markerPosition} />}
      </GoogleMap>
    </div>
  );
}
