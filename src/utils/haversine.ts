/**
 * Calculates the distance between two points on Earth using the Haversine formula.
 *
 * @param lat1 Latitude of the first point in degrees
 * @param lon1 Longitude of the first point in degrees
 * @param lat2 Latitude of the second point in degrees
 * @param lon2 Longitude of the second point in degrees
 * @returns The distance between the two points in kilometers
 */
export function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Radius of the Earth in km
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c; // Distance in km
  return distance;
}

/**
 * Calculates the speed given a distance in kilometers and time elapsed in seconds.
 * 
 * @param distanceKm Distance covered in kilometers
 * @param timeSeconds Time elapsed in seconds
 * @returns Speed in km/h
 */
export function calculateSpeed(distanceKm: number, timeSeconds: number): number {
  if (timeSeconds === 0) return 0;
  const timeHours = timeSeconds / 3600;
  return distanceKm / timeHours;
}
