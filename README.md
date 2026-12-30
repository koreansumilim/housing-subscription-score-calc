# 청약나침반 — 2027 주택청약 가점 계산기 (84점 만점)

주택공급에 관한 규칙 별표 1(개정 2026-11-24) 기준 84점 만점 청약 가점 계산기.
Live: https://koreansumilim.github.io/housing-subscription-score-calc/

## 기능

- **STEP 01 기준일·생년월일**: 입주자모집공고일(기준일), 생년월일, 혼인 여부·혼인신고일
- **STEP 02 무주택기간 (32점)**: 만 30세가 되는 날 기산(만 30세 전 혼인이면 혼인신고일), 주택 처분일이 있으면 더 늦은 날부터, 만 30세 미만 미혼 무주택 0점. 1년 미만 2점 · 1년마다 +2점 · 15년 이상 32점
- **STEP 03 부양가족 수 (35점)**: 0명 5점 · 1명마다 +5점 · 6명 이상 35점 (스텝퍼 + 빠른 선택)
- **STEP 04 청약통장 (17점)**: 6개월 미만 1점 · 6개월~1년 2점 · 1년 이상 3점 · 이후 1년마다 +1점 · 15년 이상 17점. **배우자 가입기간 50% → 최대 3점 합산(합계 17점 상한)**. **미성년 가입기간 한도**(2023-12-31 이전 2년 · 합산 5년, 제10조제6항 2024-07-01 시행) 자동 반영
- **실시간 도넛 게이지**: 84점 만점 중 총점 + 항목별 점수·진행 막대, 결과 복사·초기화
- **지역·전용면적별 가점제·추첨제 비율**(제28조 제2항·제4항): 지역 4종 × 전용면적 3구간 선택 + 전체 표 + 추첨 75% 무주택 우선·가점제 제외(1주택·최근 2년 가점제 당첨)·동점자 기준
- 함께 보기: 취득세·전세대출·전월세 저울 상호 링크

## 공식 기준 (확인일 2026-12-31)

- 「주택공급에 관한 규칙」 [별표 1] 가점제 적용기준 — 개정 2026-11-24, 시행 2026-11-24 (국토교통부령 제1635호)
  - 2026-11-24 개정: 만 30세 이상 직계비속 부양가족 인정 요건 '최근 1년 이상' → '최근 3년 이상 계속 같은 등본'
  - 별표 1 비고 2: 배우자 주택청약종합저축 가입기간의 50% → 최대 3점 합산, 합계 17점 상한
- 「주택공급에 관한 규칙」 제28조(민영주택의 일반공급): 85㎡ 이하 가점제 비율(60㎡ 이하 40% / 60~85㎡ 70% — 수도권 공공택지·투기과열지구·청약과열지역, 그 밖의 지역 40% 이하 공고), 85㎡ 초과(투기과열 80% · 청약과열 50% · 그 밖 추첨 100% · 공공건설임대 100%)
- 「주택공급에 관한 규칙」 제10조제6항: 미성년자 가입기간 인정 한도(2023-12-31 이전 최대 2년, 2024-01-01 이후와 합산 최대 5년)
- 청약홈 청약가점계산: https://www.applyhome.co.kr/ap/apg/selectAddpntCalculatorView.do
- 국가법령정보센터 [별표 1]: https://www.law.go.kr/LSW/flDownload.do?bylClsCd=110201&flSeq=171741685&gubun=
- 국가법령정보센터 제28조: https://www.law.go.kr/LSW/lsLinkProc.do?joNo=002800&lsNm=%EC%A3%BC%ED%83%9D%EA%B3%B5%EA%B8%89%EC%97%90%20%EA%B4%80%ED%95%9C%20%EA%B7%9C%EC%B9%99&mode=11

참고용 모의계산이며 청약 자격·당첨을 보장하지 않습니다.

## 파일

- `index.html` — 페이지, SEO 메타, JSON-LD(WebApplication + FAQPage 8문항), 비율 표, FAQ, 슬롯
- `config.js` — 배포 URL, `paidKit`(AI 부수익 진단기 · enabled:true), `coupangMidBanner`/`coupangBanner`(enabled:false 슬롯)
- `app.js` — `POLICY`·`RATIO`, `calc` (public API `window.CheongyakCompass`)
- `styles.css` — 린넨 아이보리 · 파인 틸 · 살구 · 머스터드, 스텝 카드 + 스티키 도넛 게이지
- `a2hs.js` — 공용 "홈 화면에 추가" 모듈 (shared와 바이트 동일)
- `previews/og.png` — 1200×630
- `tests/verify.py` — Playwright 검증 + 독립 Python 기준 계산 대조

## 검증

```bash
cd projects/housing-subscription-score-calc && python3 tests/verify.py
```

## 수익화 슬롯

- AI 부수익 1분 진단기 배너(`paidKit`, enabled: true) → https://koreansumilim.github.io/ai-income-finder/
- `coupangMidBanner`(입력 폼 아래 팁 카드), `coupangBanner`(하단) — enabled: false, url: '' / 쿠팡 파트너스 링크 발급 후 활성
- GoatCounter `koreansumilim` 정적 태그 1회
