import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../services/api';

const LocationContext = createContext(null);

const STORAGE_KEYS = {
  CITY: 'tastio_selected_city',
  ADDRESS: 'tastio_delivery_address',
};

const DEFAULT_CITIES = [
  { name: 'Prishtinë', country: 'Kosovë', latitude: 42.6629, longitude: 21.1655, branches_count: 8, restaurants_count: 8, has_coverage: true },
  { name: 'Tiranë', country: 'Shqipëri', latitude: 41.3275, longitude: 19.8187, branches_count: 1, restaurants_count: 1, has_coverage: true },
  { name: 'Prizren', country: 'Kosovë', latitude: 42.2139, longitude: 20.7397, branches_count: 1, restaurants_count: 1, has_coverage: true },
  { name: 'Pejë', country: 'Kosovë', latitude: 42.6591, longitude: 20.2883, branches_count: 0, restaurants_count: 0, has_coverage: false },
  { name: 'Ferizaj', country: 'Kosovë', latitude: 42.3706, longitude: 21.1553, branches_count: 0, restaurants_count: 0, has_coverage: false },
  { name: 'Durrës', country: 'Shqipëri', latitude: 41.3246, longitude: 19.4565, branches_count: 0, restaurants_count: 0, has_coverage: false },
];

const LOCAL_STREET_SUGGESTIONS = {
  'Prishtinë': [
    { label: 'Bulevardi Nënë Tereza, Prishtinë', street: 'Bulevardi Nënë Tereza', city: 'Prishtinë', latitude: 42.6629, longitude: 21.1655 },
    { label: 'Lagjja Dardania, Bulevardi Bill Clinton, Prishtinë', street: 'Bulevardi Bill Clinton, Dardani', city: 'Prishtinë', latitude: 42.6565, longitude: 21.1524 },
    { label: 'Bregu i Diellit, Prishtinë', street: 'Bregu i Diellit', city: 'Prishtinë', latitude: 42.6512, longitude: 21.1765 },
    { label: 'Ulpianë, Rruga Deshmorët e Kombit, Prishtinë', street: 'Rruga Deshmorët e Kombit, Ulpianë', city: 'Prishtinë', latitude: 42.6538, longitude: 21.1602 },
    { label: 'Lagjja Pejton, Prishtinë', street: 'Lagjja Pejton', city: 'Prishtinë', latitude: 42.6602, longitude: 21.1588 },
  ],
  'Tiranë': [
    { label: 'Sheshi Skënderbej, Tiranë', street: 'Sheshi Skënderbej', city: 'Tiranë', latitude: 41.3275, longitude: 19.8187 },
    { label: 'Ish-Blloku, Rruga Ismail Qemali, Tiranë', street: 'Rruga Ismail Qemali, Ish-Blloku', city: 'Tiranë', latitude: 41.3189, longitude: 19.8142 },
    { label: 'Komuna e Parisit, Tiranë', street: 'Komuna e Parisit', city: 'Tiranë', latitude: 41.3145, longitude: 19.8058 },
  ],
  'Prizren': [
    { label: 'Sheshi Shadërvan, Prizren', street: 'Sheshi Shadërvan', city: 'Prizren', latitude: 42.2089, longitude: 20.7408 },
    { label: 'Bazhdarhane, Prizren', street: 'Bazhdarhane', city: 'Prizren', latitude: 42.2145, longitude: 20.7370 },
  ],
  'Pejë': [
    { label: 'Qendra e Qytetit, Pejë', street: 'Qendra e Qytetit', city: 'Pejë', latitude: 42.6591, longitude: 20.2883 },
  ],
  'Ferizaj': [
    { label: 'Sheshi Adem Jashari, Ferizaj', street: 'Sheshi Adem Jashari', city: 'Ferizaj', latitude: 42.3706, longitude: 21.1553 },
  ],
  'Durrës': [
    { label: 'Shëtitorja Taulantia, Durrës', street: 'Shëtitorja Taulantia', city: 'Durrës', latitude: 41.3135, longitude: 19.4465 },
  ],
};

export function normalizeCityName(raw) {
  if (!raw) return 'Prishtinë';
  const lower = String(raw).trim().toLowerCase();
  if (lower.includes('prisht')) return 'Prishtinë';
  if (lower.includes('tiran')) return 'Tiranë';
  if (lower.includes('prizren')) return 'Prizren';
  if (lower.includes('pej')) return 'Pejë';
  if (lower.includes('ferizaj')) return 'Ferizaj';
  if (lower.includes('durr')) return 'Durrës';
  return String(raw).trim();
}

export function LocationProvider({ children }) {
  const [selectedCity, setSelectedCity] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.CITY);
      return saved ? normalizeCityName(saved) : 'Prishtinë';
    } catch {
      return 'Prishtinë';
    }
  });

  const [deliveryAddress, setDeliveryAddress] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.ADDRESS);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [citiesMeta, setCitiesMeta] = useState(DEFAULT_CITIES);
  const [coverageChecking, setCoverageChecking] = useState(false);

  // Ngarko metadata reale të qyteteve nga backend-i
  const refreshCitiesMeta = useCallback(async () => {
    try {
      const res = await api.get('/public/cities');
      if (res.data?.success && Array.isArray(res.data.data)) {
        setCitiesMeta(res.data.data);
      }
    } catch {
      // Mbaj fallback-un lokal nëse serveri nuk përgjigjet
    }
  }, []);

  useEffect(() => {
    refreshCitiesMeta();
  }, [refreshCitiesMeta]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.CITY, selectedCity);
    } catch {
      // ignore storage errors
    }
  }, [selectedCity]);

  useEffect(() => {
    try {
      if (deliveryAddress) {
        localStorage.setItem(STORAGE_KEYS.ADDRESS, JSON.stringify(deliveryAddress));
      } else {
        localStorage.removeItem(STORAGE_KEYS.ADDRESS);
      }
    } catch {
      // ignore storage errors
    }
  }, [deliveryAddress]);

  const selectCity = useCallback((cityName) => {
    const normalized = normalizeCityName(cityName);
    setSelectedCity(normalized);
    setDeliveryAddress((prev) => {
      if (prev && normalizeCityName(prev.city) !== normalized) {
        return null; // Rivendos adresën nëse i përket qytetit tjetër
      }
      return prev;
    });
  }, []);

  const clearDeliveryAddress = useCallback(() => {
    setDeliveryAddress(null);
  }, []);

  const checkAndSetAddress = useCallback(async ({ formatted, street, city, latitude = null, longitude = null, branchId = null }) => {
    const targetCity = normalizeCityName(city || selectedCity);
    setCoverageChecking(true);
    try {
      const res = await api.post('/public/delivery/check-coverage', {
        city: targetCity,
        address: formatted || street,
        latitude,
        longitude,
        branch_id: branchId,
      });
      const cov = res.data?.data;
      const nextAddress = {
        formatted: formatted || `${street}, ${targetCity}`,
        street: street || formatted || '',
        city: targetCity,
        latitude,
        longitude,
        covered: Boolean(cov?.covered),
        message: cov?.message || '',
        zone: cov?.recommended_zone || null,
        distanceKm: cov?.distance_km ?? null,
        matchingBranchesCount: cov?.matching_branches_count ?? 0,
      };
      setSelectedCity(targetCity);
      setDeliveryAddress(nextAddress);
      return nextAddress;
    } catch {
      const fallback = {
        formatted: formatted || `${street}, ${targetCity}`,
        street: street || formatted || '',
        city: targetCity,
        latitude,
        longitude,
        covered: false,
        message: 'Nuk u arrit të verifikohet zona e dërgesës. Provoni përsëri.',
        zone: null,
        distanceKm: null,
        matchingBranchesCount: 0,
      };
      setDeliveryAddress(fallback);
      return fallback;
    } finally {
      setCoverageChecking(false);
    }
  }, [selectedCity]);

  const getLocalSuggestions = useCallback((city = selectedCity, query = '') => {
    const normalized = normalizeCityName(city);
    const list = LOCAL_STREET_SUGGESTIONS[normalized] || [];
    const q = query.trim().toLowerCase();
    if (!q) return list;
    const filtered = list.filter((item) => item.label.toLowerCase().includes(q));
    return filtered.length > 0 ? filtered : list;
  }, [selectedCity]);

  const searchAddressSuggestions = useCallback(async (query, city = selectedCity) => {
    const normalized = normalizeCityName(city);
    const localMatches = getLocalSuggestions(normalized, query);

    if (!query || query.trim().length < 3) {
      return localMatches;
    }

    try {
      const searchQ = `${query.trim()}, ${normalized}`;
      const url = `https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&limit=5&countrycodes=xk,al&q=${encodeURIComponent(searchQ)}`;
      const resp = await fetch(url, {
        headers: { 'Accept-Language': 'sq,en' },
      });
      if (!resp.ok) return localMatches;
      const items = await resp.json();
      if (!Array.isArray(items) || items.length === 0) {
        return localMatches;
      }

      const mapped = items.map((item) => {
        const addr = item.address || {};
        const road = addr.road || addr.pedestrian || addr.suburb || addr.neighbourhood || item.display_name.split(',')[0];
        const resolvedCity = normalizeCityName(addr.city || addr.town || addr.village || addr.municipality || normalized);
        return {
          label: item.display_name.split(',').slice(0, 3).join(',').trim(),
          street: road,
          city: resolvedCity,
          latitude: parseFloat(item.lat),
          longitude: parseFloat(item.lon),
          source: 'osm',
        };
      });

      return mapped;
    } catch {
      return localMatches;
    }
  }, [selectedCity, getLocalSuggestions]);

  const reverseGeocode = useCallback(async (latitude, longitude) => {
    try {
      const url = `https://nominatim.openstreetmap.org/reverse?format=json&addressdetails=1&lat=${encodeURIComponent(latitude)}&lon=${encodeURIComponent(longitude)}`;
      const resp = await fetch(url, {
        headers: { 'Accept-Language': 'sq,en' },
      });
      if (!resp.ok) throw new Error('Reverse geocode failed');
      const data = await resp.json();
      const addr = data?.address || {};
      const road = addr.road || addr.pedestrian || addr.neighbourhood || addr.suburb || 'Lokacioni aktual';
      const resolvedCity = normalizeCityName(addr.city || addr.town || addr.village || addr.municipality || selectedCity);
      const formatted = [road, resolvedCity].filter(Boolean).join(', ');
      return { formatted, street: road, city: resolvedCity };
    } catch {
      return {
        formatted: `${selectedCity} (${latitude.toFixed(4)}, ${longitude.toFixed(4)})`,
        street: `Koordinatat GPS (${latitude.toFixed(4)}, ${longitude.toFixed(4)})`,
        city: selectedCity,
      };
    }
  }, [selectedCity]);

  const currentCityInfo = citiesMeta.find((c) => c.name === selectedCity) || DEFAULT_CITIES[0];

  return (
    <LocationContext.Provider
      value={{
        selectedCity,
        selectCity,
        citiesMeta,
        currentCityInfo,
        refreshCitiesMeta,
        deliveryAddress,
        setDeliveryAddress,
        clearDeliveryAddress,
        checkAndSetAddress,
        coverageChecking,
        getLocalSuggestions,
        searchAddressSuggestions,
        reverseGeocode,
      }}
    >
      {children}
    </LocationContext.Provider>
  );
}

export function useLocationContext() {
  const ctx = useContext(LocationContext);
  if (!ctx) {
    throw new Error('useLocationContext duhet të përdoret brenda LocationProvider');
  }
  return ctx;
}
