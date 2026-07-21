import json
import random
import os

# Base locations in Seoul (latitude, longitude, name)
CENTERS = [
    {"name": "강남구 역삼/삼성", "lat": 37.5008, "lng": 127.0374, "count": 70, "base_price": 140000},
    {"name": "마포구 서교/합정(홍대)", "lat": 37.5563, "lng": 126.9227, "count": 80, "base_price": 115000},
    {"name": "성동구 성수동", "lat": 37.5446, "lng": 127.0557, "count": 55, "base_price": 135000},
    {"name": "용산구 이태원/한남", "lat": 37.5345, "lng": 126.9940, "count": 50, "base_price": 150000},
    {"name": "중구 명동/종로", "lat": 37.5610, "lng": 126.9850, "count": 65, "base_price": 120000},
    {"name": "송파구 잠실/방이", "lat": 37.5133, "lng": 127.1001, "count": 45, "base_price": 125000},
    {"name": "영등포구 여의도/영등포", "lat": 37.5216, "lng": 126.9242, "count": 40, "base_price": 130000},
    {"name": "관악구 봉천/신림", "lat": 37.4782, "lng": 126.9515, "count": 35, "base_price": 85000},
]

ROOM_TYPES = ["Entire home/apt", "Entire home/apt", "Entire home/apt", "Private room"]
TITLES_PREFIX = ["감성 듬뿍", "역세권 3분", "풀옵션 신축", "시티뷰 프리미엄", "아늑한 투룸", "미니멀 스튜디오", "테라스 힐링", "모던 디자인", "가성비 최고"]
AMENITIES_POOL = ["Wifi", "Kitchen", "Air conditioning", "Washing machine", "Elevator", "Hair dryer", "Refrigerator", "Microwave", "Dedicated workspace", "Jacuzzi", "Free parking"]

listings = []
listing_id = 10001

random.seed(42) # Reproducible sample data

for center in CENTERS:
    for i in range(center["count"]):
        # Offset lat/lng within roughly 800m - 1.2km radius around center
        lat_offset = (random.random() - 0.5) * 0.018
        lng_offset = (random.random() - 0.5) * 0.022
        
        lat = round(center["lat"] + lat_offset, 6)
        lng = round(center["lng"] + lng_offset, 6)
        
        room_type = random.choice(ROOM_TYPES)
        bedrooms = 1 if room_type == "Private room" else random.choice([1, 1, 2, 2, 3])
        beds = bedrooms if bedrooms == 1 else bedrooms + random.choice([0, 1])
        accommodates = beds * 2 if room_type == "Entire home/apt" else 2
        
        price_variation = random.randint(-30000, 50000)
        price = max(45000, int((center["base_price"] + price_variation + (bedrooms * 25000)) / 1000) * 1000)
        cleaning_fee = random.choice([20000, 30000, 40000, 50000])
        
        # Availability in next 30 days (lower availability_30 = higher occupancy)
        availability_30 = random.randint(2, 22)
        occupancy_rate = round((30 - availability_30) / 30.0 * 100, 1)
        
        is_superhost = random.random() < 0.38
        host_total_listings = random.choice([1, 1, 1, 2, 3, 5, 8, 12])
        
        reviews_cnt = random.randint(12, 320)
        rating = round(random.uniform(4.35, 4.98), 2)
        
        # Select 5-9 random amenities
        amenities_count = random.randint(5, 9)
        amenities = random.sample(AMENITIES_POOL, min(amenities_count, len(AMENITIES_POOL)))
        
        title = f"[{center['name'].split()[0]}] {random.choice(TITLES_PREFIX)} {'원룸' if bedrooms==1 else f'{bedrooms}룸'} (최대 {accommodates}인)"
        
        listings.append({
            "id": listing_id,
            "name": title,
            "neighborhood": center["name"],
            "latitude": lat,
            "longitude": lng,
            "room_type": room_type,
            "bedrooms": bedrooms,
            "beds": beds,
            "accommodates": accommodates,
            "price": price,
            "cleaning_fee": cleaning_fee,
            "availability_30": availability_30,
            "occupancy_rate": occupancy_rate,
            "host_is_superhost": is_superhost,
            "host_listings_count": host_total_listings,
            "number_of_reviews": reviews_cnt,
            "review_scores_rating": rating,
            "amenities": amenities
        })
        listing_id += 1

output_dir = os.path.join(os.path.dirname(__file__), "..", "public", "data")
os.makedirs(output_dir, exist_ok=True)
output_path = os.path.join(output_dir, "listings.json")

with open(output_path, "w", encoding="utf-8") as f:
    json.dump(listings, f, ensure_ascii=False, indent=2)

print(f"Generated {len(listings)} listings saved to {output_path}")
