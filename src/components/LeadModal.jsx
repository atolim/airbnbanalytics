import React, { useState } from 'react';
import { X, CheckCircle, Sparkles, Send, Lock } from 'lucide-react';
import confetti from 'canvas-confetti';

export default function LeadModal({ isOpen, onClose, analytics }) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [propertyType, setPropertyType] = useState('투룸 오피스텔/빌라');
  const [submitted, setSubmitted] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name || !phone) return;

    // Trigger confetti
    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6 }
    });

    setSubmitted(true);
  };

  const handleClose = () => {
    setSubmitted(false);
    setName('');
    setPhone('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full p-6 shadow-2xl relative text-slate-100 overflow-hidden">
        {/* Close button */}
        <button
          onClick={handleClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-full hover:bg-slate-800 transition"
        >
          <X className="w-5 h-5" />
        </button>

        {!submitted ? (
          <div>
            {/* Header */}
            <div className="text-center mb-6">
              <span className="inline-flex items-center gap-1 bg-sky-500/10 text-sky-400 border border-sky-500/20 px-3 py-1 rounded-full text-xs font-bold mb-2">
                <Sparkles className="w-3.5 h-3.5" /> 500m 맞춤 상권 분석 리포트
              </span>
              <h3 className="text-xl font-black text-white tracking-tight">
                무료 정밀 분석 PDF 받기
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                현재 선택하신 위치 중심 500m 상권의 상세 가동률 & 수익성 리포트를 무료로 보내드립니다.
              </p>
            </div>

            {/* Quick summary badge */}
            {analytics && (
              <div className="bg-slate-800/80 p-3 rounded-xl border border-slate-700/80 mb-5 flex justify-around text-center text-xs">
                <div>
                  <div className="text-slate-400 text-[10px]">주변 500m 평균</div>
                  <div className="font-bold text-sky-400">₩{analytics.adr?.toLocaleString()}원</div>
                </div>
                <div className="w-px bg-slate-700"></div>
                <div>
                  <div className="text-slate-400 text-[10px]">추정 월매출</div>
                  <div className="font-bold text-emerald-400">₩{(analytics.estimatedMonthlyRevenue / 10000).toFixed(0)}만원</div>
                </div>
                <div className="w-px bg-slate-700"></div>
                <div>
                  <div className="text-slate-400 text-[10px]">상권 등급</div>
                  <div className="font-bold text-amber-300">{analytics.marketGrade?.split(' ')[1] || 'A등급'}</div>
                </div>
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  호스트 성함 / 닉네임 <span className="text-rose-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="예: 홍길동"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500 transition"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  연락처 (카카오톡/문자 발송) <span className="text-rose-400">*</span>
                </label>
                <input
                  type="tel"
                  required
                  placeholder="010-0000-0000"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500 transition"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  운영 예정 숙소 형태
                </label>
                <select
                  value={propertyType}
                  onChange={(e) => setPropertyType(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500 transition"
                >
                  <option value="원룸 스튜디오">원룸 / 미니멀 스튜디오</option>
                  <option value="투룸 오피스텔/빌라">투룸 오피스텔 / 빌라</option>
                  <option value="쓰리룸 이상 아파트/단독">쓰리룸 이상 단독 / 아파트</option>
                  <option value="아직 미정 (창업 준비 중)">아직 미정 (창업 구상 중)</option>
                </select>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full py-3 bg-gradient-to-r from-sky-500 to-indigo-500 hover:from-sky-400 hover:to-indigo-400 text-white font-extrabold text-xs rounded-xl shadow-lg transition flex items-center justify-center gap-2 active:scale-95"
                >
                  <Send className="w-4 h-4" />
                  <span>5분 이내 리포트 무료 신청하기</span>
                </button>
              </div>

              <div className="flex items-center justify-center gap-1.5 text-[10px] text-slate-400">
                <Lock className="w-3 h-3 text-emerald-400" />
                <span>개인정보는 리포트 발송용으로만 안전하게 사용됩니다.</span>
              </div>
            </form>
          </div>
        ) : (
          /* Success View */
          <div className="text-center py-6 space-y-4">
            <div className="w-16 h-16 bg-emerald-500/20 text-emerald-400 rounded-full flex items-center justify-center mx-auto border border-emerald-500/30 animate-bounce">
              <CheckCircle className="w-8 h-8" />
            </div>
            <div>
              <h3 className="text-xl font-black text-white">리포트 신청 완료!</h3>
              <p className="text-xs text-slate-300 mt-2 leading-relaxed">
                <span className="font-bold text-sky-400">{name}</span>님, 신청해 주셔서 감사합니다.<br />
                입력하신 <span className="font-bold text-white">{phone}</span>(으)로 5분 이내<br />
                <span className="text-amber-300 font-semibold">[주변 500m 에어비앤비 정밀 분석 PDF]</span>가 발송됩니다.
              </p>
            </div>
            <button
              onClick={handleClose}
              className="px-6 py-2.5 bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs rounded-xl transition border border-slate-700"
            >
              닫기
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
