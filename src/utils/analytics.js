/**
 * Calculates distance between two coordinates in meters using the Haversine formula.
 */
export function getHaversineDistance(lat1, lon1, lat2, lon2) {
  const R = 6371000; // Radius of Earth in meters
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/**
 * Analyzes listings within radiusMeters of (centerLat, centerLng).
 */
export function analyzeArea(listings, centerLat, centerLng, radiusMeters = 500) {
  if (!listings || listings.length === 0) {
    return null;
  }

  // 1. Calculate distance for all listings
  const withDistance = listings
    .map((item) => {
      const distance = getHaversineDistance(centerLat, centerLng, item.latitude, item.longitude);
      return { ...item, distance: Math.round(distance) };
    })
    .sort((a, b) => a.distance - b.distance);

  // Filter listings within radius
  const nearby = withDistance.filter((item) => item.distance <= radiusMeters);

  const totalCount = nearby.length;
  if (totalCount === 0) {
    const closest = withDistance.slice(0, 3);
    return {
      totalCount: 0,
      nearbyListings: [],
      closestListings: closest,
      center: { lat: centerLat, lng: centerLng },
      radiusMeters,
      adr: 0,
      avgOccupancy: 0,
      estimatedMonthlyRevenue: 0,
      superhostRatio: 0,
      multiHostRatio: 0,
      avgRating: 0,
      topAmenities: [],
      roomTypes: {},
      marketGrade: '데이터 범위 외 지역'
    };
  }

  // 2. Compute KPI Metrics
  const totalPrice = nearby.reduce((sum, item) => sum + item.price, 0);
  const adr = Math.round(totalPrice / totalCount);

  const totalOccupancy = nearby.reduce((sum, item) => sum + item.occupancy_rate, 0);
  const avgOccupancy = Math.round((totalOccupancy / totalCount) * 10) / 10;

  // Estimated Monthly Revenue = ADR * (30 days * occupancy rate)
  const estimatedMonthlyRevenue = Math.round(adr * 30 * (avgOccupancy / 100));

  // Superhost ratio
  const superhostsCount = nearby.filter((item) => item.host_is_superhost).length;
  const superhostRatio = Math.round((superhostsCount / totalCount) * 100);

  // Multi-listing hosts (>= 2 listings)
  const multiHostsCount = nearby.filter((item) => item.host_listings_count >= 2).length;
  const multiHostRatio = Math.round((multiHostsCount / totalCount) * 100);

  // Rating
  const totalRating = nearby.reduce((sum, item) => sum + item.review_scores_rating, 0);
  const avgRating = Math.round((totalRating / totalCount) * 100) / 100;

  // Amenities frequency
  const amenityCounts = {};
  nearby.forEach((item) => {
    (item.amenities || []).forEach((amenity) => {
      amenityCounts[amenity] = (amenityCounts[amenity] || 0) + 1;
    });
  });
  const topAmenities = Object.entries(amenityCounts)
    .map(([name, count]) => ({ name, count, ratio: Math.round((count / totalCount) * 100) }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  // Room type breakdown
  const roomTypes = {};
  nearby.forEach((item) => {
    const key = item.bedrooms === 1 ? '1룸 (원룸)' : `${item.bedrooms}룸`;
    roomTypes[key] = (roomTypes[key] || 0) + 1;
  });

  // Market grade assessment
  let marketGrade = '보통';
  if (estimatedMonthlyRevenue >= 2800000 || (avgOccupancy >= 80 && adr >= 100000)) {
    marketGrade = '💎 S등급 (고수익 알짜 상권)';
  } else if (estimatedMonthlyRevenue >= 2000000 || avgOccupancy >= 70) {
    marketGrade = '🔥 A등급 (수요 우수 상권)';
  } else if (avgOccupancy >= 60) {
    marketGrade = '👍 B등급 (안정적 상권)';
  } else {
    marketGrade = '⚠️ C등급 (경쟁 심화/수요 관망)';
  }

  return {
    totalCount,
    nearbyListings: nearby,
    closestListings: [],
    center: { lat: centerLat, lng: centerLng },
    radiusMeters,
    adr,
    avgOccupancy,
    estimatedMonthlyRevenue,
    superhostRatio,
    multiHostRatio,
    avgRating,
    topAmenities,
    roomTypes,
    marketGrade
  };
}
