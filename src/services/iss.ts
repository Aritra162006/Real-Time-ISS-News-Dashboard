export interface ISSLocationResponse {
  message: string;
  timestamp: number;
  iss_position: {
    latitude: string;
    longitude: string;
  };
}

export interface AstrosResponse {
  message: string;
  number: number;
  people: Array<{
    name: string;
    craft: string;
  }>;
}

/**
 * Fetches the current location of the ISS using HTTPS compatible API.
 */
export async function fetchISSLocation(): Promise<ISSLocationResponse> {
  const response = await fetch('https://api.wheretheiss.at/v1/satellites/25544');
  if (!response.ok) {
    throw new Error('Failed to fetch ISS location');
  }
  const data = await response.json();
  // Map the wheretheiss.at format to our existing internal interface
  return {
    message: 'success',
    timestamp: data.timestamp,
    iss_position: {
      latitude: data.latitude.toString(),
      longitude: data.longitude.toString()
    }
  };
}

/**
 * Fetches the list of people currently in space using an HTTPS proxy.
 */
export async function fetchAstros(): Promise<AstrosResponse> {
  const response = await fetch('https://api.allorigins.win/raw?url=' + encodeURIComponent('http://api.open-notify.org/astros.json'));
  if (!response.ok) {
    throw new Error('Failed to fetch astronauts');
  }
  return response.json();
}

/**
 * Fetches the nearest place name for given coordinates using Nominatim (OpenStreetMap).
 */
export async function fetchLocationName(lat: number, lon: number): Promise<string> {
  try {
    // Added email parameter to comply with Nominatim usage policy for browser environments
    const email = import.meta.env.VITE_CONTACT_EMAIL || 'user@example.com';
    const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&zoom=10&addressdetails=1&email=${email}`);
    
    if (!response.ok) return 'Over ocean / remote area';
    
    const data = await response.json();
    
    if (data.address) {
      const { city, state, country, name } = data.address;
      // Try to construct a concise location string
      if (city && country) return `${city}, ${country}`;
      if (state && country) return `${state}, ${country}`;
      if (name && country) return `${name}, ${country}`;
      if (country) return country;
    }
    
    return data.display_name ? data.display_name.split(',').slice(0, 2).join(',') : 'Over ocean / remote area';
  } catch (error) {
    return 'Over ocean / remote area';
  }
}
