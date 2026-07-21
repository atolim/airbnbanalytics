/**
 * Utility to parse and normalize raw korea_airbnb.json dataset
 */

export function normalizeListingsData(rawData) {
  if (!Array.isArray(rawData)) return [];

  const amenitiesMap = [
    { key: "주차 가능 (Parking)", regex: /parking|주차/i },
    { key: "엘리베이터 (Elevator)", regex: /elevator|엘리베이터/i },
    { key: "초고속 Wi-Fi", regex: /wi-fi|wifi|와이파이/i },
    { key: "주방 / 취사도구", regex: /kitchen|cooking|induction|cooker|self-catering|취사|주방/i },
    { key: "스마트 TV / OTT", regex: /tv|ott|netflix|youtube|넷플릭스|프로젝터/i },
    { key: "세탁기 / 건조기", regex: /washing machine|washer|dryer|세탁기|건조기/i },
    { key: "시스템 에어컨", regex: /air-conditioned|air conditioner|에어컨/i },
    { key: "커피머신 / 포트", regex: /coffee machine|illy|coffee pot|커피/i },
    { key: "테라스 / 전망", regex: /terrace|veranda|view|뷰|테라스|베란다/i }
  ];

  return rawData.map((item, idx) => {
    // Latitude & Longitude handling
    const lat = item.coordinates?.latitude || item.latitude || 37.5;
    const lng = item.coordinates?.longitude || item.longitude || 127.0;

    const fullText = (item.title + " " + (item.description || "")).toLowerCase();

    // Nightly price extraction (USD to KRW @ 1380 rate)
    let nightPriceUSD = 0;
    if (item.price && item.price.breakDown && item.price.breakDown.basePrice) {
      const desc = item.price.breakDown.basePrice.description;
      const match = desc ? desc.match(/x\s*\$([\d.]+)/) : null;
      if (match) nightPriceUSD = parseFloat(match[1]);
    }
    if (!nightPriceUSD && item.price && item.price.price) {
      const totalUSD = parseFloat(String(item.price.price).replace(/[^0-9.]/g, "")) || 0;
      nightPriceUSD = totalUSD / 5;
    }
    if (!nightPriceUSD && typeof item.price === 'number') {
      // If price was already in KRW
      nightPriceUSD = item.price / 1380;
    }

    const nightPriceKRW = Math.round((nightPriceUSD || 75) * 1380);

    // Extract amenities keywords
    const amenities = amenitiesMap
      .filter((a) => a.regex.test(fullText))
      .map((a) => a.key);

    // Accommodates
    let accommodates = 2;
    const accMatch = fullText.match(/up to (\d+)|(\d+)\s*(people|인|명)|maximum (\d+)/i);
    if (accMatch) {
      accommodates = parseInt(accMatch[1] || accMatch[2] || accMatch[4]) || 2;
    }

    // Bedrooms
    let bedrooms = 1;
    const bedMatch = fullText.match(/(\d+)\s*room|(\d+)룸|(\d+)\s*bed/i);
    if (bedMatch) {
      bedrooms = parseInt(bedMatch[1] || bedMatch[2] || bedMatch[3]) || 1;
    }

    // Rating & reviews
    const reviewsCount = item.rating?.reviewsCount || item.number_of_reviews || 12;
    const reviewScore = item.rating?.guestSatisfaction || item.rating?.accuracy || item.review_scores_rating || 4.85;
    const isSuperhost = item.host_is_superhost !== undefined ? item.host_is_superhost : (reviewsCount >= 15 || reviewScore >= 4.9);
    
    // Estimated occupancy rate (65-95%)
    const occupancyRate = item.occupancy_rate || Math.min(95, Math.max(60, Math.round(68 + (reviewScore - 4.0) * 20 + Math.min(reviewsCount, 50) * 0.15)));

    return {
      id: item.id || `korea-airbnb-${idx}`,
      name: item.title || item.name || '에어비앤비 숙소',
      title: item.title || item.name || '에어비앤비 숙소',
      description: item.description || '',
      thumbnail: item.thumbnail || '',
      url: item.url || `https://www.airbnb.com/rooms/${item.id}`,
      latitude: lat,
      longitude: lng,
      price: nightPriceKRW,
      nightPriceUSD: Math.round(nightPriceUSD),
      cleaning_fee: Math.round(nightPriceKRW * 0.25),
      occupancy_rate: occupancyRate,
      host_is_superhost: isSuperhost,
      host_listings_count: isSuperhost ? 3 : 1,
      number_of_reviews: reviewsCount,
      review_scores_rating: Math.round(reviewScore * 100) / 100,
      rating: item.rating || {
        accuracy: reviewScore,
        cleanliness: reviewScore,
        location: reviewScore,
        guestSatisfaction: reviewScore,
        reviewsCount: reviewsCount
      },
      bedrooms: bedrooms,
      accommodates: accommodates,
      amenities: amenities.length > 0 ? amenities : ["초고속 Wi-Fi", "주방 / 취사도구", "시스템 에어컨"],
      room_type: bedrooms > 1 ? `독채 (${bedrooms}룸)` : "원룸형 독채"
    };
  });
}
