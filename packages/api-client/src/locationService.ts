// Parangipettai Fishing Harbour coordinates
export const HARBOUR_COORDS = { lat: 11.4931, lng: 79.7612 };
export const KASIMEDU_HARBOUR_COORDS = HARBOUR_COORDS;

// Pincode to coordinate approximation for region
const CHENNAI_PINCODES: Record<string, { lat: number; lng: number; area: string }> = {
  '600013': { lat: 13.1231, lng: 80.2972, area: 'Royapuram / Parangipettai' },
  '600001': { lat: 13.0882, lng: 80.2854, area: 'Parrys / Fort' },
  '600021': { lat: 13.1118, lng: 80.2892, area: 'Washermanpet' },
  '600081': { lat: 13.1360, lng: 80.2940, area: 'Tondiarpet' },
  '600019': { lat: 13.1600, lng: 80.3010, area: 'Tiruvottiyur' },
  '600004': { lat: 13.0335, lng: 80.2693, area: 'Mylapore' },
  '600017': { lat: 13.0418, lng: 80.2341, area: 'T. Nagar' },
  '600020': { lat: 13.0067, lng: 80.2571, area: 'Adyar' },
  '600034': { lat: 13.0601, lng: 80.2407, area: 'Nungambakkam' },
  '600040': { lat: 13.0850, lng: 80.2101, area: 'Anna Nagar' },
  '600042': { lat: 12.9803, lng: 80.2222, area: 'Velachery' },
  '600096': { lat: 12.9600, lng: 80.2450, area: 'Perungudi / OMR' },
  '600119': { lat: 12.8900, lng: 80.2280, area: 'Sholinganallur' },
  '600045': { lat: 12.9224, lng: 80.1272, area: 'Tambaram' },
};

/**
 * Calculates Haversine distance in KM between two lat/lng points, with driving road factor adjustment.
 */
export function calculateHaversineDistance(
  lat1: number,
  lon1: number,
  lat2: number = KASIMEDU_HARBOUR_COORDS.lat,
  lon2: number = KASIMEDU_HARBOUR_COORDS.lng
): number {
  const R = 6371; // Radius of the earth in km
  const dLat = deg2rad(lat2 - lat1);
  const dLon = deg2rad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const directKm = R * c; // Distance in km
  
  // Apply estimated driving road route multiplier (~1.25) and round to 1 decimal place
  const roadKm = Math.max(1, Math.round(directKm * 1.25 * 10) / 10);
  return roadKm;
}

function deg2rad(deg: number): number {
  return deg * (Math.PI / 180);
}

/**
 * Auto-detect user's GPS coordinates using browser Geolocation API
 */
export function getGPSLocation(): Promise<{ lat: number; lng: number; accuracyKm: number }> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Geolocation is not supported by your browser'));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
          accuracyKm: Math.round((position.coords.accuracy / 1000) * 10) / 10
        });
      },
      (error) => {
        let msg = 'Failed to get location';
        if (error.code === error.PERMISSION_DENIED) {
          msg = 'Location permission was denied. Please allow location access or type your pincode.';
        } else if (error.code === error.POSITION_UNAVAILABLE) {
          msg = 'Location information is unavailable.';
        } else if (error.code === error.TIMEOUT) {
          msg = 'Location request timed out.';
        }
        reject(new Error(msg));
      },
      { timeout: 10000, enableHighAccuracy: true }
    );
  });
}

/**
 * Calculate distance based on a pincode or address query
 */
export function calculateDistanceByPincode(pincodeStr: string): number | null {
  const cleaned = pincodeStr.trim();
  if (CHENNAI_PINCODES[cleaned]) {
    const coords = CHENNAI_PINCODES[cleaned];
    return calculateHaversineDistance(coords.lat, coords.lng);
  }

  // Fallback heuristic for standard 6-digit Indian pincode if starting with 600
  if (/^600\d{3}$/.test(cleaned)) {
    const lastDigits = parseInt(cleaned.substring(3), 10);
    // Estimate distance based on pincode numeric offset from central Chennai
    const approxKm = Math.min(35, Math.max(2, Math.round((lastDigits % 50) * 0.7 + 3)));
    return approxKm;
  }

  return null;
}
