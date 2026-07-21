import React, { useState, useEffect, useMemo } from 'react';
import MapView from './components/MapView';
import AnalyticsPanel from './components/AnalyticsPanel';
import LeadModal from './components/LeadModal';
import { analyzeArea } from './utils/analytics';
import { normalizeListingsData } from './utils/dataLoader';
import { Search, Sparkles, Building2 } from 'lucide-react';

export default function App() {
  const [listings, setListings] = useState([]);
  const [center, setCenter] = useState({ lat: 37.5080, lng: 127.0350 }); // Default: Gangnam
  const [activePreset, setActivePreset] = useState('gangnam');
  const [selectedRadius, setSelectedRadius] = useState(500); // 500m default
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [isLeadModalOpen, setIsLeadModalOpen] = useState(false);
  const [dataLoaded, setDataLoaded] = useState(false);

  // 1. Fetch korea_airbnb.json dataset
  useEffect(() => {
    fetch('/data/korea_airbnb.json')
      .then((res) => res.json())
      .then((rawData) => {
        const normalized = normalizeListingsData(rawData);
        setListings(normalized);
        setDataLoaded(true);
      })
      .catch((err) => {
        console.error('Failed to load korea_airbnb.json dataset:', err);
      });
  }, []);

  // 2. Recalculate Analytics on center, radius, or listings change
  const analytics = useMemo(() => {
    if (!listings || listings.length === 0) return null;
    return analyzeArea(listings, center.lat, center.lng, selectedRadius);
  }, [listings, center, selectedRadius]);

  // Handle Preset Jump (강남, 홍대, 명동, 인천공항, 김포공항)
  const handleSelectPreset = (preset) => {
    setActivePreset(preset.id || null);
    setCenter({ lat: preset.lat, lng: preset.lng });
  };

  // Free Geocoding Search via OpenStreetMap Nominatim
  const handleSearchSubmit = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    setIsSearching(true);
    setActivePreset(null);
    try {
      const q = searchQuery.includes('한국') || searchQuery.includes('서울') ? searchQuery : `한국 ${searchQuery}`;
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(q)}`
      );
      const results = await res.json();
      if (results && results.length > 0) {
        const top = results[0];
        setCenter({ lat: parseFloat(top.lat), lng: parseFloat(top.lon) });
      } else {
        alert('검색 결과 위치를 찾을 수 없습니다. (예: 강남역, 홍대입구, 명동, 인천공항, 김포공항)');
      }
    } catch (err) {
      console.error('Geocoding search error:', err);
      alert('주소 검색 중 오류가 발생했습니다.');
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <div className="flex flex-col h-screen w-screen bg-slate-950 text-slate-100 overflow-hidden font-sans">
      {/* Top Navigation Bar */}
      <header className="h-16 border-b border-slate-800 bg-slate-900/90 backdrop-blur-md px-4 flex items-center justify-between z-20 shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-tr from-sky-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-sky-500/20">
            <Building2 className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-extrabold text-white tracking-tight">Korea Airbnb Analytics</h1>
              <span className="bg-emerald-500/10 text-emerald-400 text-[10px] font-bold px-2 py-0.5 rounded-full border border-emerald-500/20 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                korea_airbnb.json 실데이터
              </span>
            </div>
            <p className="text-[11px] text-slate-400 hidden sm:block">한국 주요 상권(강남/홍대/명동/공항) 에어비앤비 데이터 분석</p>
          </div>
        </div>

        {/* Address Search Bar */}
        <form onSubmit={handleSearchSubmit} className="relative max-w-sm w-full mx-4">
          <input
            type="text"
            placeholder="지역, 역 이름 검색 (예: 강남, 홍대, 명동, 김포공항)"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-950 border border-slate-700/80 rounded-xl pl-9 pr-16 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500 transition"
          />
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <button
            type="submit"
            disabled={isSearching}
            className="absolute right-1.5 top-1 px-2.5 py-1 bg-sky-600 hover:bg-sky-500 text-white text-[11px] font-bold rounded-lg transition active:scale-95"
          >
            {isSearching ? '검색중...' : '이동'}
          </button>
        </form>

        {/* CTA Lead Trigger */}
        <button
          onClick={() => setIsLeadModalOpen(true)}
          className="hidden md:flex items-center gap-1.5 px-3.5 py-2 bg-gradient-to-r from-sky-500 to-indigo-500 hover:from-sky-400 hover:to-indigo-400 text-white font-bold text-xs rounded-xl transition shadow-md active:scale-95"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>무료 상세 리포트 신청</span>
        </button>
      </header>

      {/* Main Body Grid Layout */}
      <main className="flex-1 flex flex-col md:flex-row overflow-hidden p-3 gap-3">
        {/* Left: Interactive Map Container */}
        <section className="flex-1 h-full min-h-[350px] relative rounded-2xl overflow-hidden border border-slate-800 shadow-inner">
          {!dataLoaded ? (
            <div className="w-full h-full flex flex-col items-center justify-center bg-slate-900 text-slate-400 gap-3">
              <div className="w-8 h-8 border-4 border-sky-500 border-t-transparent rounded-full animate-spin"></div>
              <span className="text-xs font-semibold">korea_airbnb.json 로딩 중...</span>
            </div>
          ) : (
            <MapView
              center={center}
              onCenterChange={(newCenter) => {
                setCenter(newCenter);
                setActivePreset(null);
              }}
              listings={listings}
              nearbyListings={analytics?.nearbyListings || []}
              radiusMeters={selectedRadius}
            />
          )}
        </section>

        {/* Right: Analytics Dashboard Panel */}
        <section className="w-full md:w-[430px] lg:w-[470px] h-full shrink-0">
          <AnalyticsPanel
            analytics={analytics}
            onSelectPreset={handleSelectPreset}
            activePreset={activePreset}
            selectedRadius={selectedRadius}
            onChangeRadius={setSelectedRadius}
            onOpenLeadModal={() => setIsLeadModalOpen(true)}
          />
        </section>
      </main>

      {/* Lead Generation Modal */}
      <LeadModal
        isOpen={isLeadModalOpen}
        onClose={() => setIsLeadModalOpen(false)}
        analytics={analytics}
      />
    </div>
  );
}
