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
 * Fetches the current location of the ISS.
 */
export async function fetchISSLocation(): Promise<ISSLocationResponse> {
  const response = await fetch('http://api.open-notify.org/iss-now.json');
  if (!response.ok) {
    throw new Error('Failed to fetch ISS location');
  }
  return response.json();
}

/**
 * Fetches the list of people currently in space.
 */
export async function fetchAstros(): Promise<AstrosResponse> {
  const response = await fetch('http://api.open-notify.org/astros.json');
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
    const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&zoom=10&addressdetails=1`);
    if (!response.ok) return 'Unknown Location (Ocean)';
    const data = await response.json();
    return data.display_name || 'Unknown Location (Ocean)';
  } catch (error) {
    return 'Unknown Location (Ocean)';
  }
}
