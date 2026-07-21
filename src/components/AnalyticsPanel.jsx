import React, { useState } from 'react';
import {
  Building2,
  DollarSign,
  TrendingUp,
  Award,
  CheckCircle2,
  ShieldCheck,
  MapPin,
  Sparkles,
  ArrowRight,
  ExternalLink,
  BedDouble,
  Star,
  Layers
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

export default function AnalyticsPanel({
  analytics,
  onSelectPreset,
  onOpenLeadModal,
  selectedRadius,
  onChangeRadius,
  activePreset
}) {
  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'listings'

  if (!analytics) return null;

  const {
    totalCount,
    adr,
    avgOccupancy,
    estimatedMonthlyRevenue,
    superhostRatio,
    multiHostRatio,
    avgRating,
    topAmenities,
    roomTypes,
    marketGrade,
    nearbyListings,
    radiusMeters
  } = analytics;

  const presets = [
    { id: 'gangnam', name: '🔥 강남', lat: 37.5080, lng: 127.0350 },
    { id: 'hongdae', name: '🎨 홍대', lat: 37.5500, lng: 126.9180 },
    { id: 'myeongdong', name: '🛍️ 명동', lat: 37.5610, lng: 126.9850 },
    { id: 'incheon', name: '✈️ 인천공항', lat: 37.4930, lng: 126.4990 },
    { id: 'gimpo', name: '🛫 김포공항', lat: 37.5595, lng: 126.8115 }
  ];

  const radii = [
    { label: '500m', value: 500 },
    { label: '1km', value: 1000 },
    { label: '2km', value: 2000 }
  ];

  // Room type chart data
  const chartData = Object.entries(roomTypes || {}).map(([name, count]) => ({
    name,
    count
  }));

  const COLORS = ['#38BDF8', '#818CF8', '#C084FC', '#F472B6'];

  return (
    <div className="flex flex-col h-full bg-slate-900 text-slate-100 p-4 sm:p-5 overflow-y-auto font-sans rounded-2xl border border-slate-800 shadow-2xl space-y-5">
      {/* 1. Top Header & Presets */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2.5">
            <span className="p-2 bg-gradient-to-tr from-sky-500/20 to-indigo-500/20 text-sky-400 rounded-xl border border-sky-500/30 shadow-inner">
              <Building2 className="w-5 h-5" />
            </span>
            <div>
              <h2 className="text-base font-bold text-white tracking-tight">상권 분석 보고서</h2>
              <p className="text-[11px] text-slate-400">korea_airbnb.json 실데이터 기반</p>
            </div>
          </div>

          {/* Radius Selector */}
          <div className="flex items-center bg-slate-950 p-1 rounded-xl border border-slate-800 gap-1">
            {radii.map((r) => (
              <button
                key={r.value}
                onClick={() => onChangeRadius(r.value)}
                className={`px-2 py-0.5 text-[11px] font-bold rounded-lg transition ${
                  selectedRadius === r.value
                    ? 'bg-sky-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>
        </div>

        {/* 5 Quick Buttons (강남, 홍대, 명동, 인천공항, 김포공항) */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
          <span className="text-[11px] text-slate-400 font-semibold whitespace-nowrap flex items-center gap-1 mr-1 shrink-0">
            <MapPin className="w-3.5 h-3.5 text-rose-400" /> 핫스팟:
          </span>
          {presets.map((p) => {
            const isActive = activePreset === p.id;
            return (
              <button
                key={p.id}
                onClick={() => onSelectPreset(p)}
                className={`px-3 py-1 text-xs rounded-xl transition border font-bold whitespace-nowrap flex items-center gap-1 shrink-0 active:scale-95 ${
                  isActive
                    ? 'bg-gradient-to-r from-sky-500 to-indigo-600 text-white border-sky-400 shadow-md shadow-sky-500/20'
                    : 'bg-slate-800 hover:bg-slate-750 text-slate-300 border-slate-700/80'
                }`}
              >
                {p.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Mode Tabs */}
      <div className="flex bg-slate-950/80 p-1 rounded-xl border border-slate-800/80 text-xs font-semibold">
        <button
          onClick={() => setActiveTab('overview')}
          className={`flex-1 py-1.5 rounded-lg transition flex items-center justify-center gap-1.5 ${
            activeTab === 'overview'
              ? 'bg-slate-800 text-sky-400 font-bold shadow'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>상권 종합 요약</span>
        </button>
        <button
          onClick={() => setActiveTab('listings')}
          className={`flex-1 py-1.5 rounded-lg transition flex items-center justify-center gap-1.5 ${
            activeTab === 'listings'
              ? 'bg-slate-800 text-sky-400 font-bold shadow'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <BedDouble className="w-3.5 h-3.5" />
          <span>주변 숙소 목록 ({totalCount})</span>
        </button>
      </div>

      {activeTab === 'overview' ? (
        <>
          {/* Executive Status Banner */}
          <div className="bg-gradient-to-br from-slate-800/90 to-slate-900 p-4 rounded-2xl border border-slate-700/80 shadow-md">
            <div className="flex justify-between items-center mb-1.5">
              <span className="text-xs font-semibold text-sky-400 flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" /> 상권 평가 등급
              </span>
              <span className="text-xs bg-sky-500/10 text-sky-300 font-bold px-2 py-0.5 rounded-full border border-sky-500/30">
                반경 {radiusMeters >= 1000 ? `${radiusMeters / 1000}km` : `${radiusMeters}m`} 내 {totalCount}개 숙소
              </span>
            </div>
            <div className="text-xl font-extrabold text-white">{marketGrade}</div>
          </div>

          {totalCount === 0 ? (
            /* Empty State Warning with Closest Listings Suggestion */
            <div className="bg-amber-500/10 border border-amber-500/30 p-4 rounded-xl text-center space-y-3">
              <p className="text-xs text-amber-200 font-medium">
                선택한 반경({radiusMeters >= 1000 ? `${radiusMeters / 1000}km` : `${radiusMeters}m`}) 내 등록된 숙소가 없습니다.
              </p>
              <button
                onClick={() => onChangeRadius(radiusMeters === 500 ? 1000 : 2000)}
                className="px-3 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-lg transition"
              >
                분석 반경 넓히기 ({radiusMeters === 500 ? '1km' : '2km'})
              </button>
            </div>
          ) : (
            <>
              {/* 3. Core KPI Grid */}
              <div className="grid grid-cols-2 gap-3">
                {/* KPI 1: Estimated Monthly Revenue */}
                <div className="bg-gradient-to-br from-sky-950/50 to-slate-800/70 p-3.5 rounded-xl border border-sky-500/30 shadow-sm relative overflow-hidden">
                  <div className="text-xs font-medium text-slate-400 mb-1 flex items-center justify-between">
                    <span>추정 월 매출</span>
                    <DollarSign className="w-4 h-4 text-sky-400" />
                  </div>
                  <div className="text-xl font-black text-sky-400 tracking-tight">
                    ₩{estimatedMonthlyRevenue > 0 ? (estimatedMonthlyRevenue / 10000).toFixed(0) + '만' : 0}원
                  </div>
                  <div className="text-[10px] text-slate-400 mt-1">ADR × 30일 × 가동률</div>
                </div>

                {/* KPI 2: Occupancy Rate */}
                <div className="bg-slate-800/60 p-3.5 rounded-xl border border-slate-700/60">
                  <div className="text-xs font-medium text-slate-400 mb-1 flex items-center justify-between">
                    <span>추정 가동률</span>
                    <TrendingUp className="w-4 h-4 text-emerald-400" />
                  </div>
                  <div className="text-xl font-black text-emerald-400 tracking-tight">
                    {avgOccupancy}%
                  </div>
                  <div className="text-[10px] text-slate-400 mt-1">지역 평균 점유율</div>
                </div>

                {/* KPI 3: ADR */}
                <div className="bg-slate-800/60 p-3.5 rounded-xl border border-slate-700/60">
                  <div className="text-xs font-medium text-slate-400 mb-1 flex items-center justify-between">
                    <span>평균 1박 단가</span>
                    <span className="text-[10px] text-amber-400 font-bold">ADR</span>
                  </div>
                  <div className="text-base font-extrabold text-white">
                    ₩{adr.toLocaleString()}원
                  </div>
                  <div className="text-[10px] text-slate-400 mt-1">1박 평단가 평균</div>
                </div>

                {/* KPI 4: Superhost & Rating */}
                <div className="bg-slate-800/60 p-3.5 rounded-xl border border-slate-700/60">
                  <div className="text-xs font-medium text-slate-400 mb-1 flex items-center justify-between">
                    <span>슈퍼호스트 비율</span>
                    <Award className="w-4 h-4 text-amber-400" />
                  </div>
                  <div className="text-base font-extrabold text-amber-300">
                    {superhostRatio}% <span className="text-xs font-normal text-slate-400">(⭐ {avgRating})</span>
                  </div>
                  <div className="text-[10px] text-slate-400 mt-1">다중 호스트: {multiHostRatio}%</div>
                </div>
              </div>

              {/* 4. Top Amenities in area */}
              {topAmenities.length > 0 && (
                <div className="bg-slate-800/40 p-4 rounded-xl border border-slate-800">
                  <div className="text-xs font-bold text-slate-300 mb-3 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-sky-400" />
                    <span>상권 내 핵심 보유 시설 TOP 5</span>
                  </div>
                  <div className="space-y-2">
                    {topAmenities.map((item) => (
                      <div key={item.name} className="flex items-center justify-between text-xs">
                        <span className="text-slate-300 font-medium truncate max-w-[170px]">{item.name}</span>
                        <div className="flex items-center gap-2 w-1/2">
                          <div className="w-full bg-slate-700 h-1.5 rounded-full overflow-hidden">
                            <div
                              className="bg-sky-400 h-full rounded-full transition-all duration-500"
                              style={{ width: `${item.ratio}%` }}
                            ></div>
                          </div>
                          <span className="text-[11px] text-slate-400 font-semibold w-8 text-right">{item.ratio}%</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 5. Room type breakdown chart */}
              {chartData.length > 0 && (
                <div className="bg-slate-800/40 p-4 rounded-xl border border-slate-800">
                  <div className="text-xs font-bold text-slate-300 mb-2 flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5 text-indigo-400" />
                    <span>숙소 방 구조 분포</span>
                  </div>
                  <div className="h-32 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                        <XAxis dataKey="name" stroke="#94A3B8" fontSize={10} tickLine={false} />
                        <YAxis stroke="#94A3B8" fontSize={10} tickLine={false} />
                        <Tooltip
                          contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', borderRadius: '8px', fontSize: '11px' }}
                        />
                        <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                          {chartData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              )}
            </>
          )}

          {/* 6. Lead Magnet CTA Button */}
          <div className="bg-gradient-to-r from-sky-600 to-indigo-600 p-4 rounded-2xl shadow-lg border border-sky-400/30 text-center space-y-3">
            <div className="text-sm font-extrabold text-white flex items-center justify-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-amber-300" />
              <span>무료 500m 정밀 타겟 보고서</span>
            </div>
            <p className="text-xs text-sky-100 opacity-90">
              해당 상권의 예상 수익률 계산서 및 경쟁 숙소 차별화 무료 컨설팅 리포트를 받아보세요!
            </p>
            <button
              onClick={onOpenLeadModal}
              className="w-full py-2.5 bg-white hover:bg-slate-100 text-sky-900 font-extrabold text-xs rounded-xl transition shadow-md flex items-center justify-center gap-2 active:scale-95"
            >
              <span>상세 리포트 즉시 받기</span>
              <ArrowRight className="w-4 h-4 text-sky-600" />
            </button>
          </div>
        </>
      ) : (
        /* Detailed Listings Tab */
        <div className="space-y-3">
          <div className="text-xs text-slate-400 font-medium flex justify-between items-center">
            <span>반경 내 탐색된 숙소 총 <strong className="text-sky-400">{nearbyListings.length}</strong>개</span>
            <span className="text-[11px] text-slate-500">클릭 시 상세 정보 및 링크</span>
          </div>

          {nearbyListings.length === 0 ? (
            <div className="text-center py-8 text-slate-500 text-xs">
              선택한 반경 내에 등록된 숙소가 없습니다.
            </div>
          ) : (
            <div className="space-y-2.5 max-h-[500px] overflow-y-auto pr-1">
              {nearbyListings.map((item) => (
                <div
                  key={item.id}
                  className="bg-slate-800/70 hover:bg-slate-800 border border-slate-700/60 p-3 rounded-xl transition flex gap-3 items-center"
                >
                  {item.thumbnail ? (
                    <img
                      src={item.thumbnail}
                      alt={item.title}
                      className="w-16 h-16 object-cover rounded-lg shrink-0 border border-slate-700"
                    />
                  ) : (
                    <div className="w-16 h-16 bg-slate-900 rounded-lg shrink-0 flex items-center justify-center text-slate-600 text-xs">
                      No Image
                    </div>
                  )}

                  <div className="flex-1 min-w-0">
                    <h4 className="text-xs font-bold text-white truncate mb-1" title={item.title}>
                      {item.title}
                    </h4>
                    <div className="flex items-center gap-2 text-[11px] text-slate-400 mb-1.5">
                      <span className="text-amber-400 font-semibold flex items-center gap-0.5">
                        <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                        {item.review_scores_rating}
                      </span>
                      <span>• 리뷰 {item.number_of_reviews}개</span>
                      <span>• 거리 {item.distance}m</span>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="text-xs font-black text-sky-400">
                        ₩{item.price.toLocaleString()} <span className="text-[10px] text-slate-400 font-normal">/박</span>
                      </div>
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[11px] font-bold text-indigo-400 hover:text-indigo-300 flex items-center gap-1"
                      >
                        <span>에어비앤비</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
