/* ==========================================================================
   청약나침반 — 2027 주택청약 가점 계산기 (84점 만점)
   --------------------------------------------------------------------------
   이 파일만 수정하면 사이트에 바로 반영됩니다. (빌드 과정 없음)

   1) siteUrl — 배포 주소 (canonical · og:url · og:image)
   2) paidKit — 결과 하단 AI 부수익 1분 진단기 배너 (enabled: true)
   3) coupangMidBanner — 입력 폼 바로 아래 '에디터 추천 팁' 카드 슬롯
      · 1팀 쿠팡 파트너스 단축 링크를 받으면 url 입력 후 enabled: true 로 변경
   4) coupangBanner — 페이지 하단 배너 슬롯
   5) 가점 기준표는 app.js 상단 POLICY 참고
   ========================================================================== */

window.CHEONGYAK_COMPASS_CONFIG = {
  siteName: '청약나침반 — 2027 주택청약 가점 계산기 (84점 만점)',
  publisherName: '청약나침반',
  updated: '2026-12-31',

  /* 배포 주소 */
  siteUrl: 'https://koreansumilim.github.io/housing-subscription-score-calc/',

  /* AI 부수익 1분 진단기 연결 배너 슬롯 (결과 하단 · 활성) */
  paidKit: {
    enabled: true,
    badge: '청약 준비 끝나면 같이 보기',
    title: '청약 통장 굴리는 동안, 나에게 맞는 AI 부수익 루트도 1분 진단',
    description: '얼굴·인스타 공개 없이 집에서 시작할 수 있는 AI 부업 유형을 6문항 1분 진단으로 확인해 보세요.',
    bullets: [],
    priceLabel: '',
    priceNote: '',
    ctaLabel: '1분 무료 진단 해보기',
    url: 'https://koreansumilim.github.io/ai-income-finder/',
    note: '무료 · 회원가입 없음 · 답변은 브라우저에만 저장',
    rel: 'noopener'
  },

  /* 쿠팡 파트너스 중간 추천 카드 (입력 폼 바로 아래 · 네이티브 팁 카드)
     ※ 슬롯 준비 완료 — 1팀 쿠팡 파트너스 단축 링크 발급 후 url 입력 + enabled: true */
  coupangMidBanner: {
    enabled: false,
    kicker: '💡 청약 준비 전에 같이 챙기는 것',
    title: '청약통장 만들고 바로 챙기는 서류 보관함, 첫 신청 때 당황하지 마세요',
    description: '주민등록등본·가족관계증명서·청약통장 사본을 한 폴더에 모아 두면 공고 볼 때마다 서류를 다시 찾을 일이 줄어요.',
    ctaLabel: '서류 보관함 살펴보기',
    url: '',
    disclosure: '이 포스팅은 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.'
  },

  /* 쿠팡 파트너스 하단 배너 슬롯 (페이지 하단)
     ※ 슬롯 준비 완료 — 1팀 쿠팡 파트너스 단축 링크 발급 후 url 입력 + enabled: true */
  coupangBanner: {
    enabled: false,
    badge: '쿠팡 파트너스',
    title: '내 집 마련 첫걸음, 청약·부동산 기초 책 한 권',
    description: '청약 제도와 내 집 마련 순서를 처음부터 차근차근 짚어 주는 입문서',
    imageUrl: '',
    ctaLabel: '쿠팡에서 보기',
    url: '',
    disclosure: '이 포스팅은 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.'
  }
};
