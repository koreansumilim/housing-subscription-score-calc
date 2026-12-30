/* ==========================================================================
   청약나침반 — 2027 주택청약 가점 계산기 (84점 만점)
   브라우저 안에서만 계산 · 외부 요청 없음
   --------------------------------------------------------------------------
   POLICY — 2026-12-31 확인 기준
   · 「주택공급에 관한 규칙」 [별표 1] 가점제 적용기준 (개정 2026-11-24,
     시행 2026-11-24 / 국토교통부령 제1635호)
   · 무주택기간 32점: 만 30세가 되는 날(그 전 혼인이면 혼인신고일)부터 기산,
     주택 처분 시 처분 후 무주택자가 된 날과 위 기산일 중 늦은 날부터.
     만 30세 미만 미혼 무주택자 0점. 1년 미만 2점, 1년마다 +2점, 15년 이상 32점.
   · 부양가족 35점: 0명 5점, 1명마다 +5점, 6명 이상 35점.
     (2026-11-24 개정: 만 30세 이상 직계비속은 최근 3년 이상 계속 같은 등본)
   · 청약통장 17점: 6개월 미만 1점 · 6~12개월 2점 · 1년 이상 3점 · 이후 1년마다 +1점
     · 15년 이상 17점. 배우자 가입기간 50% → 최대 3점 합산, 합계 17점 상한.
   · 미성년 가입기간: 2023-12-31 이전 최대 2년, 2024-01-01 이후 합산 최대 5년
     (제10조제6항, 2024-07-01 시행).
   · 가점제·추첨제 비율: 제28조 제2항·제4항.
   ========================================================================== */
(function () {
  'use strict';

  var CFG = window.CHEONGYAK_COMPASS_CONFIG || {};
  var DAY = 86400000;

  var POLICY = {
    verified: '2026-12-31',
    ruleName: '주택공급에 관한 규칙 [별표 1]',
    ruleAmended: '2026-11-24',
    maxHousing: 32,
    maxFamily: 35,
    maxAccount: 17,
    maxSpouse: 3,
    maxTotal: 84,
    minorCutoff: '2024-01-01',
    minorCapPreYears: 2,
    minorCapTotalYears: 5,
    adultAge: 19,
    housingBaseAge: 30
  };

  /* 지역 × 전용면적별 가점제 비율(%) — 제28조 제2항(85㎡ 이하)·제4항(85㎡ 초과) */
  var RATIO = {
    overheat: {
      label: '투기과열지구',
      s60:  { g: 40, note: '60㎡ 이하 · 투기과열지구 → 가점 40% · 추첨 60%' },
      s85:  { g: 70, note: '60㎡ 초과 85㎡ 이하 · 투기과열지구 → 가점 70% · 추첨 30%' },
      s85p: { g: 80, note: '85㎡ 초과 · 투기과열지구 → 가점 80% · 추첨 20%' }
    },
    adjust: {
      label: '청약과열지역(조정대상지역)',
      s60:  { g: 40, note: '60㎡ 이하 · 청약과열지역 → 가점 40% · 추첨 60%' },
      s85:  { g: 70, note: '60㎡ 초과 85㎡ 이하 · 청약과열지역 → 가점 70% · 추첨 30%' },
      s85p: { g: 50, note: '85㎡ 초과 · 청약과열지역 → 가점 50% · 추첨 50%' }
    },
    public: {
      label: '수도권 공공택지(GB 해제 50% 이상)',
      s60:  { g: 40, note: '60㎡ 이하 · 수도권 공공택지 → 가점 40% · 추첨 60%' },
      s85:  { g: 70, note: '60㎡ 초과 85㎡ 이하 · 수도권 공공택지 → 가점 70% · 추첨 30%' },
      s85p: { g: 80, below: true, note: '85㎡ 초과 · 수도권 공공택지 → 가점 80% 이하(시·군·구 공고) · 추첨 나머지' }
    },
    other: {
      label: '그 밖의 지역',
      s60:  { g: 40, below: true, note: '60㎡ 이하 · 그 밖의 지역 → 가점 40% 이하(시·군·구 공고) · 추첨 나머지' },
      s85:  { g: 40, below: true, note: '60㎡ 초과 85㎡ 이하 · 그 밖의 지역 → 가점 40% 이하(시·군·구 공고) · 추첨 나머지' },
      s85p: { g: 0,  note: '85㎡ 초과 · 그 밖의 지역 → 추첨 100%(가점제 없음)' }
    }
  };

  /* ---------- helpers ---------- */
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function parseDate(s) {
    if (!s) return null;
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s).trim());
    if (!m) return null;
    var y = +m[1], mo = +m[2], d = +m[3];
    var dt = new Date(Date.UTC(y, mo - 1, d));
    if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== d) return null;
    return dt;
  }
  function fmtDate(dt) {
    if (!dt) return '—';
    return dt.getUTCFullYear() + '-' + pad2(dt.getUTCMonth() + 1) + '-' + pad2(dt.getUTCDate());
  }
  function addYears(dt, n) {
    var y = dt.getUTCFullYear() + n, mo = dt.getUTCMonth(), d = dt.getUTCDate();
    var last = new Date(Date.UTC(y, mo + 1, 0)).getUTCDate();
    return new Date(Date.UTC(y, mo, Math.min(d, last)));
  }
  function daysBetween(a, b) { return Math.round((b.getTime() - a.getTime()) / DAY); }
  function fullMonths(from, to) {
    if (!from || !to || to < from) return 0;
    var m = (to.getUTCFullYear() - from.getUTCFullYear()) * 12 + (to.getUTCMonth() - from.getUTCMonth());
    if (to.getUTCDate() < from.getUTCDate()) m -= 1;
    return Math.max(0, m);
  }
  function monthsText(months) {
    if (months === null || months === undefined) return '—';
    var y = Math.floor(months / 12), m = months % 12;
    if (y <= 0) return m + '개월';
    return y + '년' + (m ? ' ' + m + '개월' : '');
  }

  /* ---------- scoring functions (public for tests) ---------- */
  function scoreHousingMonths(months, under30Unmarried, notStarted) {
    if (under30Unmarried || notStarted) return 0;
    var years = Math.floor(months / 12);
    if (years >= 15) return 32;
    if (years >= 1) return years * 2 + 2;
    return 2;
  }
  function scoreFamilyCount(n) {
    var c = Math.max(0, Math.floor(n));
    return Math.min(35, 5 + 5 * c);
  }
  function scoreAccountMonths(months) {
    if (months === null || months === undefined || months < 0) return 0;
    if (months < 6) return 1;
    if (months < 12) return 2;
    return Math.min(17, 3 + Math.floor((months - 12) / 12));
  }
  function scoreSpouseMonths(months) {
    if (months === null || months === undefined || months <= 0) return 0;
    var half = Math.floor(months / 2);
    if (half < 6) return 1;
    if (half < 12) return 2;
    return 3;
  }

  /* 미성년 가입기간 인정 한도 → 보정된 가입 시작일 */
  function minorAdjustedStart(join, birth, ref) {
    if (!join || !birth || !ref) return { start: join, excessDays: 0, minorSpanDays: 0, recognizedDays: 0 };
    var adult = addYears(birth, POLICY.adultAge);
    if (join >= adult) return { start: join, excessDays: 0, minorSpanDays: 0, recognizedDays: 0 };
    var minorEnd = adult < ref ? adult : ref;
    if (minorEnd <= join) return { start: join, excessDays: 0, minorSpanDays: 0, recognizedDays: 0 };
    var cutoff = parseDate(POLICY.minorCutoff);
    var spanDays = daysBetween(join, minorEnd);
    var preEnd = minorEnd < cutoff ? minorEnd : cutoff;
    var preDays = preEnd > join ? daysBetween(join, preEnd) : 0;
    var postStart = join > cutoff ? join : cutoff;
    var postDays = minorEnd > postStart ? daysBetween(postStart, minorEnd) : 0;
    var capPre = daysBetween(join, addYears(join, POLICY.minorCapPreYears));
    var capTotal = daysBetween(join, addYears(join, POLICY.minorCapTotalYears));
    var recPre = Math.min(preDays, capPre);
    var recPost = Math.min(postDays, Math.max(0, capTotal - recPre));
    var recognized = recPre + recPost;
    var excess = Math.max(0, spanDays - recognized);
    return {
      start: new Date(join.getTime() + excess * DAY),
      excessDays: excess,
      minorSpanDays: spanDays,
      recognizedDays: recognized
    };
  }

  /* ---------- core calculation ---------- */
  function calcCore(inp) {
    var ref = parseDate(inp.refDate) || parseDate('2026-12-31');
    var birth = parseDate(inp.birthDate);
    var married = !!inp.married;
    var marriageDate = married ? parseDate(inp.marriageDate) : null;
    var hasDisposed = !!inp.hasDisposed;
    var disposedDate = hasDisposed ? parseDate(inp.disposedDate) : null;
    var join = parseDate(inp.joinDate);
    var hasSpouse = !!inp.hasSpouse;
    var spouseJoin = hasSpouse ? parseDate(inp.spouseJoinDate) : null;
    var familyCount = Math.max(0, Math.min(6, Math.floor(Number(inp.familyCount) || 0)));
    var warnings = [];

    /* --- 무주택기간 --- */
    var age30 = birth ? addYears(birth, POLICY.housingBaseAge) : null;
    var under30Unmarried = false;
    var notStarted = false;
    var startDate = null;
    var housingMonths = 0;
    var housingStartNote = '';
    if (!birth) {
      warnings.push('생년월일을 입력하면 무주택기간을 계산할 수 있어요.');
      notStarted = true;
      housingStartNote = '생년월일 필요';
    } else {
      under30Unmarried = !married && ref < age30;
      if (under30Unmarried) {
        housingStartNote = '만 30세 미만 미혼 무주택 → 0점';
      } else {
        var base = (married && marriageDate && marriageDate < age30) ? marriageDate : age30;
        startDate = base;
        var usedDisposed = false;
        if (disposedDate && disposedDate > startDate) { startDate = disposedDate; usedDisposed = true; }
        if (startDate > ref) {
          notStarted = true;
          housingMonths = 0;
          housingStartNote = '기산일(' + fmtDate(startDate) + ')이 기준일보다 늦어요';
        } else {
          housingMonths = fullMonths(startDate, ref);
          housingStartNote = '기산일 ' + fmtDate(startDate) + (usedDisposed ? ' (처분일)' : (married && marriageDate && marriageDate < age30 ? ' (혼인신고일)' : ' (만 30세)'));
        }
      }
    }
    var housingPoints = scoreHousingMonths(housingMonths, under30Unmarried, notStarted);

    /* --- 부양가족 --- */
    var familyPoints = scoreFamilyCount(familyCount);

    /* --- 청약통장 --- */
    var ownMonthsRaw = join ? fullMonths(join, ref) : 0;
    var ownAdj = minorAdjustedStart(join, birth, ref);
    var ownStart = ownAdj.start;
    var ownMonths = (join && join <= ref) ? fullMonths(ownStart, ref) : 0;
    var ownPoints = (join && join <= ref) ? scoreAccountMonths(ownMonths) : 0;
    var minorNote = '';
    if (ownAdj.excessDays > 0) {
      var excessMonths = Math.round(ownAdj.excessDays / 30.4375);
      minorNote = '미성년 가입기간 ' + monthsText(Math.round(ownAdj.minorSpanDays / 30.4375)) + ' 중 인정 한도 초과 ' + monthsText(excessMonths) + ' 제외';
    }
    var spouseMonths = (spouseJoin && spouseJoin <= ref) ? fullMonths(spouseJoin, ref) : 0;
    var spousePoints = hasSpouse ? scoreSpouseMonths(spouseMonths) : 0;
    var rawAccount = ownPoints + spousePoints;
    var accountPoints = Math.min(POLICY.maxAccount, rawAccount);
    var capped = rawAccount > POLICY.maxAccount;

    var total = housingPoints + familyPoints + accountPoints;

    return {
      ref: ref, birth: birth, married: married, marriageDate: marriageDate,
      hasDisposed: hasDisposed, disposedDate: disposedDate,
      age30: age30, under30Unmarried: under30Unmarried, notStarted: notStarted,
      startDate: startDate, housingMonths: housingMonths, housingPoints: housingPoints,
      housingStartNote: housingStartNote,
      familyCount: familyCount, familyPoints: familyPoints,
      join: join, ownMonthsRaw: ownMonthsRaw, ownMonths: ownMonths, ownPoints: ownPoints,
      minorExcessDays: ownAdj.excessDays, minorNote: minorNote,
      hasSpouse: hasSpouse, spouseJoin: spouseJoin, spouseMonths: spouseMonths,
      spousePoints: spousePoints, accountPoints: accountPoints, accountCapped: capped,
      total: total, remaining: POLICY.maxTotal - total, warnings: warnings
    };
  }

  /* ---------- read inputs ---------- */
  function readInputs() {
    return {
      refDate: ($('#refDate') || {}).value,
      birthDate: ($('#birthDate') || {}).value,
      married: ($('#married') || {}).checked,
      marriageDate: ($('#marriageDate') || {}).value,
      hasDisposed: ($('#hasDisposed') || {}).checked,
      disposedDate: ($('#disposedDate') || {}).value,
      familyCount: ($('#familyCount') || {}).value,
      joinDate: ($('#joinDate') || {}).value,
      hasSpouse: ($('#hasSpouse') || {}).checked,
      spouseJoinDate: ($('#spouseJoinDate') || {}).value
    };
  }

  function setText(id, text) {
    var el = document.getElementById(id);
    if (el) el.textContent = text;
  }

  /* ---------- gauge ---------- */
  var CIRC = 2 * Math.PI * 86;

  function setArc(id, len, offset) {
    var el = document.getElementById(id);
    if (!el) return;
    var span = Math.max(0, len - (len > 6 ? 2.4 : 0));
    el.setAttribute('stroke-dasharray', span.toFixed(2) + ' ' + (CIRC - span).toFixed(2));
    el.setAttribute('stroke-dashoffset', (-offset).toFixed(2));
  }

  function renderGauge(res) {
    var unit = CIRC / POLICY.maxTotal;
    var lH = res.housingPoints * unit;
    var lF = res.familyPoints * unit;
    var lA = res.accountPoints * unit;
    setArc('arcHousing', lH, 0);
    setArc('arcFamily', lF, lH);
    setArc('arcAccount', lA, lH + lF);

    setText('totalScore', String(res.total));
    setText('remainingPoints', res.remaining + '점');
    setText('bdHousingVal', String(res.housingPoints));
    setText('bdFamilyVal', String(res.familyPoints));
    setText('bdAccountVal', String(res.accountPoints));
    setText('bdHousing', '');
    var bh = $('#bdHousing'), bf = $('#bdFamily'), ba = $('#bdAccount');
    if (bh) bh.style.width = Math.max(0, res.housingPoints / 32 * 100).toFixed(1) + '%';
    if (bf) bf.style.width = Math.max(0, res.familyPoints / 35 * 100).toFixed(1) + '%';
    if (ba) ba.style.width = Math.max(0, res.accountPoints / 17 * 100).toFixed(1) + '%';
    setText('gaugeVerdict', '무주택기간 ' + res.housingPoints + '점 · 부양가족 ' + res.familyPoints + '점 · 통장 ' + res.accountPoints + '점');
  }

  /* ---------- render ---------- */
  function render() {
    var inp = readInputs();
    var res = calcCore(inp);

    /* 날짜 입력 활성/비활성 */
    var md = $('#marriageDate');
    if (md) md.disabled = !inp.married;
    var dd = $('#disposedDate');
    if (dd) dd.disabled = !inp.hasDisposed;
    var sd = $('#spouseJoinDate');
    if (sd) sd.disabled = !inp.hasSpouse;

    /* STEP 01 힌트 */
    if (res.age30) {
      setText('age30Date', fmtDate(res.age30));
    } else {
      setText('age30Date', '—');
    }

    /* STEP 02 무주택기간 */
    var hpText, hpNote = res.housingStartNote;
    if (res.under30Unmarried) {
      hpText = '아직 기간 시작 전';
    } else if (res.notStarted) {
      hpText = '0개월';
    } else {
      hpText = monthsText(res.housingMonths);
    }
    setText('housingPeriodText', hpText);
    setText('housingStartNote', hpNote);
    setText('housingPoints', res.housingPoints + '점');
    var hpEl = $('#housingPoints');
    if (hpEl) hpEl.innerHTML = res.housingPoints + '점 <small>/ 32</small>';
    var hb = $('#housingBar');
    if (hb) hb.style.width = Math.max(0, res.housingPoints / 32 * 100).toFixed(1) + '%';

    var housingHint = '1년 미만 2점 · 1년 늘 때마다 +2점 · 15년 이상 32점';
    if (res.under30Unmarried) housingHint = '만 30세 미만 미혼 무주택자는 무주택기간 점수가 0점이에요. (만 30세가 되면 기산 시작)';
    else if (res.married && res.marriageDate && res.age30 && res.marriageDate < res.age30) housingHint = '만 30세 전에 혼인 → 혼인신고일부터 기산했어요.';
    setText('housingHint', housingHint);

    /* STEP 03 부양가족 */
    setText('famCount', res.familyCount >= 6 ? '6+' : String(res.familyCount));
    setText('familyText', (res.familyCount >= 6 ? '6명 이상' : res.familyCount + '명') + (res.familyCount === 0 ? ' (본인만)' : ' (본인 제외)'));
    var fpEl = $('#familyPoints');
    if (fpEl) fpEl.innerHTML = res.familyPoints + '점 <small>/ 35</small>';
    var fb = $('#familyBar');
    if (fb) fb.style.width = Math.max(0, res.familyPoints / 35 * 100).toFixed(1) + '%';

    /* STEP 04 청약통장 */
    var acctText;
    if (!inp.joinDate) acctText = '가입일을 입력하세요';
    else if (res.join > res.ref) acctText = '가입일이 기준일보다 늦어요';
    else acctText = monthsText(res.ownMonths) + ' → ' + res.ownPoints + '점';
    setText('accountText', acctText);
    var spText;
    if (!res.hasSpouse) spText = '배우자 통장 없음 (+0점)';
    else if (!res.spouseJoin || res.spouseJoin > res.ref) spText = '배우자 가입일을 확인해 주세요 (+0점)';
    else spText = '배우자 ' + monthsText(res.spouseMonths) + '의 50%(' + monthsText(Math.floor(res.spouseMonths / 2)) + ') → +' + res.spousePoints + '점';
    if (res.accountCapped) spText += ' · 합산 상한 17점 적용';
    setText('spouseText', spText);
    var apEl = $('#accountPoints');
    if (apEl) apEl.innerHTML = res.accountPoints + '점 <small>/ 17</small>';
    var ab = $('#accountBar');
    if (ab) ab.style.width = Math.max(0, res.accountPoints / 17 * 100).toFixed(1) + '%';
    setText('accountHint', res.minorNote || '6개월 미만 1점 · 6개월~1년 2점 · 1년 이상 3점 · 이후 1년마다 +1점 · 15년 이상 17점');

    /* 경고 */
    var warnEl = document.getElementById('calcWarning');
    if (warnEl) { warnEl.hidden = true; warnEl.textContent = ''; }

    renderGauge(res);
  }

  /* ---------- ratio table ---------- */
  function renderRatio() {
    var region = ($('#regionSelect') || {}).value || 'overheat';
    var area = ($('#areaSelect') || {}).value || 's85';
    var cell = (RATIO[region] || RATIO.overheat)[area] || RATIO.overheat.s85;
    var g = cell.g;
    var lot = 100 - g;
    var gajeomTxt = g + '%' + (cell.below ? ' 이하' : '');
    var chucheomTxt = cell.g === 0 ? '100%' : (lot + '%' + (cell.below ? ' 이상' : ''));
    setText('rvGajeom', gajeomTxt);
    setText('rvChucheom', chucheomTxt);
    setText('ratioNote', cell.note);
    var fill = $('#rvFill');
    if (fill) fill.style.width = Math.max(0, Math.min(100, g)) + '%';

    $all('#ratioTable tr[data-area]').forEach(function (tr) {
      var isArea = tr.getAttribute('data-area') === area;
      $all('td', tr).forEach(function (td) {
        td.classList.toggle('is-active', isArea && td.getAttribute('data-col') === region);
      });
    });
    var rv = $('#ratioVerdict');
    if (rv) rv.classList.toggle('is-lottery-heavy', g < 50);
  }

  /* ---------- summary / copy ---------- */
  function summary(res) {
    var lines = [];
    lines.push('■ 청약나침반 — 2027 주택청약 가점 (84점 만점)');
    lines.push('기준일(공고일): ' + fmtDate(res.ref));
    lines.push('총점: ' + res.total + '점 / 84점');
    lines.push('① 무주택기간: ' + res.housingPoints + '점 / 32 — ' + (res.under30Unmarried ? '만 30세 미만 미혼 무주택(0점)' : (res.notStarted ? '기간 미시작' : monthsText(res.housingMonths) + ' (' + res.housingStartNote + ')')));
    lines.push('② 부양가족 수: ' + res.familyPoints + '점 / 35 — ' + (res.familyCount >= 6 ? '6명 이상' : res.familyCount + '명'));
    lines.push('③ 청약통장: ' + res.accountPoints + '점 / 17 — 본인 ' + monthsText(res.ownMonths) + ' (' + res.ownPoints + '점) + 배우자 ' + res.spousePoints + '점' + (res.accountCapped ? ' (합산 상한 17점)' : ''));
    if (res.minorNote) lines.push('   · ' + res.minorNote);
    lines.push('출처: 주택공급에 관한 규칙 별표 1(개정 2026-11-24) · 청약홈 applyhome.co.kr');
    lines.push('참고용 모의계산 — 실제 점수는 입주자모집공고일 기준 청약홈 순위확인서로 확인하세요.');
    return lines.join('\n');
  }

  var toastTimer = null;
  function toast(msg) {
    var el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg; el.hidden = false;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.hidden = true; }, 2200);
  }
  function fallbackCopy(text) {
    try {
      var ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.top = '-1000px';
      document.body.appendChild(ta); ta.select();
      var ok = document.execCommand('copy');
      document.body.removeChild(ta);
      if (ok) toast('결과를 복사했어요.');
    } catch (e) { /* noop */ }
  }
  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { toast('결과를 복사했어요.'); }, function () { fallbackCopy(text); });
    } else fallbackCopy(text);
  }

  /* ---------- banner slots (config-driven) ---------- */
  function renderSlots() {
    var kit = CFG.paidKit || {};
    var kitSlot = document.getElementById('paid-kit-slot');
    if (kitSlot) {
      if (kit.enabled && kit.url) {
        kitSlot.hidden = false;
        kitSlot.setAttribute('data-slot-state', 'active');
        kitSlot.innerHTML =
          '<aside class="promo-card promo-kit" id="paid-kit-card" aria-label="' + esc(kit.title || '연결 배너') + '">' +
            '<div class="promo-body">' +
              '<span class="promo-badge">' + esc(kit.badge || '추천') + '</span>' +
              '<h3 class="promo-title">' + esc(kit.title || '') + '</h3>' +
              '<p class="promo-desc">' + esc(kit.description || '') + '</p>' +
              (kit.note ? '<p class="promo-note">' + esc(kit.note) + '</p>' : '') +
            '</div>' +
            '<div class="promo-action">' +
              '<a class="btn btn-primary" id="paid-kit-cta" href="' + esc(kit.url) + '" target="_blank" rel="' + esc(kit.rel || 'noopener') + '" data-goatcounter-click="banner:housing-subscription-score-calc:ai-income-finder">' + esc(kit.ctaLabel || '보러 가기') + '</a>' +
            '</div>' +
          '</aside>';
      } else {
        kitSlot.hidden = true; kitSlot.setAttribute('data-slot-state', 'off'); kitSlot.innerHTML = '';
      }
    }

    var cp = CFG.coupangBanner || {};
    var cpSlot = document.getElementById('coupang-banner-slot');
    if (cpSlot) {
      if (cp.enabled && cp.url) {
        cpSlot.hidden = false; cpSlot.setAttribute('data-slot-state', 'active');
        cpSlot.innerHTML =
          '<aside class="promo-card promo-coupang" id="coupang-banner" aria-label="' + esc(cp.title || '쿠팡 파트너스 배너') + '">' +
            (cp.imageUrl ? '<img class="promo-image" src="' + esc(cp.imageUrl) + '" alt="" loading="lazy">' : '') +
            '<div class="promo-body">' +
              '<span class="promo-badge promo-badge-coupang">' + esc(cp.badge || '쿠팡 파트너스') + '</span>' +
              '<h3 class="promo-title">' + esc(cp.title || '') + '</h3>' +
              '<p class="promo-desc">' + esc(cp.description || '') + '</p>' +
              '<p class="promo-disclosure" id="coupang-disclosure">' + esc(cp.disclosure || '') + '</p>' +
            '</div>' +
            '<div class="promo-action"><a class="btn btn-primary" id="coupang-cta" href="' + esc(cp.url) + '" target="_blank" rel="noopener sponsored" data-goatcounter-click="coupang:housing-subscription-score-calc-bottom">' + esc(cp.ctaLabel || '보러 가기') + '</a></div>' +
          '</aside>';
      } else {
        cpSlot.hidden = true; cpSlot.setAttribute('data-slot-state', 'off'); cpSlot.innerHTML = '';
      }
    }

    var cm = CFG.coupangMidBanner || {};
    var cmSlot = document.getElementById('coupang-mid-slot');
    if (cmSlot) {
      if (cm.enabled && cm.url) {
        cmSlot.hidden = false; cmSlot.setAttribute('data-slot-state', 'active');
        cmSlot.innerHTML =
          '<a class="tip-pick" id="coupang-mid-card" href="' + esc(cm.url) + '" target="_blank" rel="noopener sponsored" data-goatcounter-click="coupang:housing-subscription-score-calc-mid">' +
            (cm.kicker ? '<span class="tip-pick-kicker">' + esc(cm.kicker) + '</span>' : '') +
            '<span class="tip-pick-title">' + esc(cm.title || '') + '</span>' +
            '<span class="tip-pick-desc">' + esc(cm.description || '') + '</span>' +
            '<span class="tip-pick-more" id="coupang-mid-cta">' + esc(cm.ctaLabel || '자세히 보기') + ' <span aria-hidden="true">→</span></span>' +
            '<span class="tip-pick-foot"><span class="tip-pick-partner">쿠팡 파트너스</span><span id="coupang-mid-disclosure">' + esc(cm.disclosure || '') + '</span></span>' +
          '</a>';
      } else {
        cmSlot.hidden = true; cmSlot.setAttribute('data-slot-state', 'off'); cmSlot.innerHTML = '';
      }
    }
  }

  /* ---------- init ---------- */
  function setFamily(n) {
    var v = Math.max(0, Math.min(6, n));
    var h = $('#familyCount');
    if (h) h.value = String(v);
    render();
  }

  function init() {
    var form = $('#calcForm');
    if (!form) return;
    renderSlots();

    form.addEventListener('input', render);
    form.addEventListener('change', render);

    var minus = $('#famMinus'), plus = $('#famPlus');
    if (minus) minus.addEventListener('click', function () { setFamily((Number($('#familyCount').value) || 0) - 1); });
    if (plus) plus.addEventListener('click', function () { setFamily((Number($('#familyCount').value) || 0) + 1); });
    $all('.chip-btn[data-fam]').forEach(function (btn) {
      btn.addEventListener('click', function () { setFamily(Number(btn.getAttribute('data-fam'))); });
    });

    var rs = $('#regionSelect'), as = $('#areaSelect');
    if (rs) rs.addEventListener('change', renderRatio);
    if (as) as.addEventListener('change', renderRatio);

    var copyBtn = $('#copyBtn');
    if (copyBtn) copyBtn.addEventListener('click', function () { copyText(summary(calcCore(readInputs()))); });

    var resetBtn = $('#resetBtn');
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        form.reset();
        var defaults = { '#refDate': '2026-12-31', '#birthDate': '1992-08-01', '#marriageDate': '2019-05-18', '#disposedDate': '2024-06-01', '#joinDate': '2015-03-10', '#spouseJoinDate': '2022-06-01' };
        Object.keys(defaults).forEach(function (sel) { var el = $(sel); if (el) el.value = defaults[sel]; });
        var h = $('#familyCount'); if (h) h.value = '2';
        ['#married', '#hasDisposed', '#hasSpouse'].forEach(function (sel) { var el = $(sel); if (el) el.checked = false; });
        var rr = $('#regionSelect'); if (rr) rr.value = 'overheat';
        var aa = $('#areaSelect'); if (aa) aa.value = 's85';
        renderRatio();
        render();
      });
    }

    renderRatio();
    render();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

  /* public API for tests / debugging (no network) */
  window.CheongyakCompass = {
    POLICY: POLICY,
    RATIO: RATIO,
    calc: calcCore,
    scoreHousingMonths: scoreHousingMonths,
    scoreFamilyCount: scoreFamilyCount,
    scoreAccountMonths: scoreAccountMonths,
    scoreSpouseMonths: scoreSpouseMonths,
    minorAdjustedStart: minorAdjustedStart,
    summary: summary,
    monthsText: monthsText
  };
})();
