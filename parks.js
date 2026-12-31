/* 파크스 공통 설정과 배치도 — index.html, map.html, admin.html 이 함께 씁니다.
   요금, 전화번호, 배치도를 바꿀 때는 이 파일만 고치면 세 페이지에 모두 반영됩니다. */
const PARKS = {
  version: 'v3.3',
  url: 'https://zsiklzhtotlaozuxdumb.supabase.co',
  key: 'sb_publishable_y1jh83wxGBH6Xp0PcIxhwQ_Kr03Ibeb',
  phone: '010-6464-1666',
  kakao: 'https://pf.kakao.com/_PNxcPn/chat',
  guide: 'https://blog.naver.com/fatjoon/223857925667',
  demo: false,   // true 로 두면 실제 DB 대신 예시 데이터로 움직입니다 (미리보기 전용)
};

/* 요금표 (원) — 기간별 합계 */
const SIZES = {
  single: { name: '원룸',   dim: '90×90×210cm',  cells: 1, price: { 1: 59000,  3: 159000, 6: 283000, 12: 496000 },  fit: '캠핑 장비, 골프백, 냉장고 같은 대형 가전' },
  double: { name: '투룸',   dim: '180×90×210cm', cells: 2, price: { 1: 99000,  3: 267000, 6: 475000, 12: 832000 },  fit: '1인 가구 이삿짐, 소형 가구' },
  triple: { name: '쓰리룸', dim: '270×90×210cm', cells: 3, price: { 1: 139000, 3: 375000, 6: 667000, 12: 1165000 }, fit: '원룸 이사 짐, 사무실 집기' },
  quad:   { name: '포룸',   dim: '360×90×210cm 또는 180×180×210cm', cells: 4, price: { 1: 189000, 3: 510000, 6: 907000, 12: 1588000 }, fit: '리모델링·이삿짐, 사업자 재고' },
  half:   { name: '하프룸', dim: '90×90×100cm',  cells: 1, price: { 1: 29000,  3: 78000,  6: 139000, 12: 244000 },  fit: '리빙박스, 계절옷, 이불, 택배 재고' },
};
const TERMS = [1, 3, 6, 12];

/* 배치도: 위에서 아래 순서. P=기둥, PP=두 칸 기둥, IN=주차장 출입구 */
const seq = (c, hi, lo) => Array.from({ length: hi - lo + 1 }, (_, i) => c + String(hi - i).padStart(2, '0'));
const FLOOR = {
  H: [...seq('H', 12, 9), 'P', ...seq('H', 8, 5), 'P', ...seq('H', 4, 1)],
  G: seq('G', 13, 1),
  F: seq('F', 13, 1),
  E: seq('E', 14, 1),
  D: [...seq('D', 11, 8), 'PP', ...seq('D', 7, 4), 'P', ...seq('D', 3, 1)],
  C: seq('C', 14, 1),
  B: seq('B', 14, 1),
  A: [['A22', 'A21'], ['A20', 'A19'], ['A18', 'A17'], ['A16', 'A15'], 'P', ['A14', 'A13'], ['A12', 'A11'], ['A10', 'A09'], ['A08', 'A07'], 'P', 'IN', ['A06', 'A05'], ['A04', 'A03'], ['A02', 'A01']],
  I: ['I04', 'I03', 'I02', 'I01'],
};
const isHalf = id => id[0] === 'A';
const ALL_UNITS = Object.values(FLOOR).flat(2).filter(x => /^[A-I]\d\d$/.test(x)).sort();

const FX = { H: .15, G: 1.5, F: 2.5, E: 3.85, D: 4.85, C: 6.2, B: 7.2, A: 8.55 };
const FW = 10.2, FH = 16.55, FT = .75, HW = .75;

/* cell(id) => {cls, html, label} 를 받아 배치도 HTML을 만듭니다. */
function floorHTML(cell) {
  const px = v => (v / FW * 100).toFixed(3) + '%', py = v => (v / FH * 100).toFixed(3) + '%';
  const unit = (id, x, y, w) => {
    const c = cell(id);
    return `<button type="button" class="u ${c.cls || ''}" data-u="${id}" style="left:${px(x)};top:${py(y)};width:${px(w)};height:${py(1)}" aria-label="${c.label || id}">${c.html || id}</button>`;
  };
  const pillar = (x, y, w, h) => `<i class="pillar" style="left:${px(x)};top:${py(y)};width:${px(w)};height:${py(h)}" title="기둥"></i>`;
  let out = '';
  for (const col of 'HGFEDCBA') {
    const x = FX[col], w = col === 'A' ? HW * 2 : 1;
    out += `<b class="col" style="left:${px(x)};top:0;width:${px(w)};height:${py(FT - .1)}">${col}${col === 'A' ? '<small> 하프룸</small>' : ''}</b>`;
    let y = FT;
    for (const v of FLOOR[col]) {
      if (v === 'P') out += pillar(x, y, w, 1);
      else if (v === 'PP') { out += pillar(x, y, w, 2); y++; }
      else if (v === 'IN') out += `<span class="gate" style="left:${px(x)};top:${py(y)};width:${px(w)};height:${py(1)}">주차장<br>출입구</span>`;
      else if (Array.isArray(v)) { out += unit(v[0], x, y, HW) + unit(v[1], x + HW, y, HW); }
      else out += unit(v, x, y, 1);
      y++;
    }
  }
  FLOOR.I.forEach((id, i) => out += unit(id, 4.35 + i, FT + 14.65, 1));
  out += `<span class="gate main" style="left:${px(1.5)};top:${py(FT + 13.1)};width:${px(2)};height:${py(.8)}">현위치</span>`;
  out += `<span class="gate" style="left:${px(1)};top:${py(FT + 14.35)};width:${px(3)};height:${py(1)}">메인 출입구</span>`;
  const l = .05, r = FW - .05, t = FT - .08, b = FT + 14.08, b2 = FT + 15.72, sx = 4.27, dy = FT + 10;
  const wall = `<svg class="wall" viewBox="0 0 ${FW} ${FH}" preserveAspectRatio="none" aria-hidden="true"><path d="M2 ${b}H${l}V${t}H${r}V${dy + .1}M${r} ${dy + .95}V${b2}H${sx}V${b}H3"/></svg>`;
  return `<div class="floor" style="aspect-ratio:${FW}/${FH}">${wall}${out}</div>`;
}

/* 같은 열에서 기둥에 끊기지 않고 이어진 빈칸 n개 묶음 찾기 */
function findRuns(isFree, n) {
  const runs = [];
  for (const col of 'HGFEDCB') {
    let g = [];
    const flush = () => { for (let i = 0; i + n <= g.length;) { const w = g.slice(i, i + n); if (w.every(isFree)) { runs.push(w); i += n; } else i++; } g = []; };
    for (const v of FLOOR[col]) (v === 'P' || v === 'PP') ? flush() : g.push(v);
    flush();
  }
  return runs;
}

const won = n => Number(n || 0).toLocaleString('ko-KR') + '원';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const digits = s => String(s || '').replace(/\D/g, '');
function fmtPhone(s) {
  return String(s || '').split(/[,/]/).map(p => {
    const v = digits(p);
    if (v.length === 11) return `${v.slice(0, 3)}-${v.slice(3, 7)}-${v.slice(7)}`;
    if (v.length === 10 && v.startsWith('02')) return `02-${v.slice(2, 6)}-${v.slice(6)}`;
    if (v.length === 10) return `${v.slice(0, 3)}-${v.slice(3, 6)}-${v.slice(6)}`;
    return p.trim();
  }).filter(Boolean).join(', ');
}

/* 고객용: 창고 번호와 사용 여부만 가져옵니다 (고객 정보는 요청하지 않음) */
async function fetchStatus() {
  if (PARKS.demo) return Object.fromEntries(ALL_UNITS.map(id => [id, !/^(A(0[1-5]|11|12|17|21)|B0[1-4]|C0[1-6]|C10|D0[1-5]|E0[2-7]|F0[1-7]|F1[01]|G0[1-6]|H0[1-9]|H10|I0[12])$/.test(id)]));
  const r = await fetch(`${PARKS.url}/rest/v1/warehouses?select=unit_no,status&order=unit_no`, { headers: { apikey: PARKS.key, Authorization: 'Bearer ' + PARKS.key } });
  if (!r.ok) throw new Error('status ' + r.status);
  const rows = await r.json();
  if (!rows.length) throw new Error('empty');
  return Object.fromEntries(rows.map(x => [String(x.unit_no).trim(), !x.status || x.status === '이용가능']));   // 예약·청소 중인 칸은 빈칸으로 보이지 않음
}
function countFree(free) {
  const ok = id => free[id] === true;
  return {
    half: ALL_UNITS.filter(id => isHalf(id) && ok(id)).length,
    single: ALL_UNITS.filter(id => !isHalf(id) && ok(id)).length,
    double: findRuns(ok, 2).length, triple: findRuns(ok, 3).length, quad: findRuns(ok, 4).length,
  };
}

/* 상담 문의 저장. 실패하면 오류를 던집니다. */
async function sendInquiry({ unit, type, name, phone, message }) {
  if (PARKS.demo) return new Promise(r => setTimeout(r, 500));
  const r = await fetch(`${PARKS.url}/rest/v1/inquiries`, {
    method: 'POST',
    headers: { apikey: PARKS.key, Authorization: 'Bearer ' + PARKS.key, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
    body: JSON.stringify({ unit_no: unit || '미정', unit_type: type || '미정', customer_name: name, phone, message: message || null }),
  });
  if (!r.ok) throw new Error('inquiry ' + r.status);
}

/* 문의 양식 (홈페이지와 배치도 공용) */
function inquiryForm(id, target) {
  return `<form class="inq" id="${id}" novalidate>
    ${target ? '' : `<label for="${id}-size">필요한 크기</label><select id="${id}-size"><option value="미정">아직 모르겠어요</option>${['half', 'single', 'double', 'triple', 'quad'].map(k => `<option>${SIZES[k].name}</option>`).join('')}</select>`}
    <label for="${id}-name">이름</label><input id="${id}-name" autocomplete="name" maxlength="40">
    <label for="${id}-phone">연락처</label><input id="${id}-phone" type="tel" inputmode="numeric" autocomplete="tel" placeholder="01012345678" maxlength="20">
    <label for="${id}-msg">맡길 짐, 희망 날짜 <small>(선택)</small></label><textarea id="${id}-msg" rows="3" maxlength="800"></textarea>
    <div class="agree"><input type="checkbox" id="${id}-ok"><label for="${id}-ok">개인정보 수집·이용에 동의합니다</label> <a href="index.html#privacy" target="_blank" rel="noopener">내용 보기</a></div>
    <p class="err" id="${id}-err" role="alert" hidden></p>
    <button class="btn blue" id="${id}-go">상담 문의 보내기</button>
  </form>`;
}
function bindInquiry(id, target) {
  const f = document.getElementById(id); if (!f) return;
  const $ = k => document.getElementById(`${id}-${k}`);
  $('phone').addEventListener('blur', () => $('phone').value = fmtPhone($('phone').value));
  f.addEventListener('submit', async e => {
    e.preventDefault();
    const fail = (m, el) => { $('err').textContent = m; $('err').hidden = false; el && el.focus(); };
    $('err').hidden = true;
    const name = $('name').value.trim(), phone = fmtPhone($('phone').value);
    if (!name) return fail('이름을 입력해 주세요.', $('name'));
    if (!/^0\d{8,10}$/.test(digits(phone))) return fail('연락처를 숫자만 다시 확인해 주세요. 예: 01012345678', $('phone'));
    if (!$('ok').checked) return fail('개인정보 수집·이용 동의에 체크해 주세요.', $('ok'));
    const t = target ? target() : { type: $('size').value };
    const msg = [t.note, $('msg').value.trim()].filter(Boolean).join(' ');
    $('go').disabled = true; $('go').textContent = '보내는 중…';
    try {
      await sendInquiry({ unit: t.unit, type: t.type, name, phone, message: msg });
      f.outerHTML = `<div class="done" tabindex="-1"><strong>문의가 접수되었습니다</strong><p>확인 후 ${esc(phone)} 번호로 연락드리겠습니다. 급하시면 <a href="tel:${PARKS.phone}">${PARKS.phone}</a>으로 전화 주세요.</p></div>`;
    } catch (_) {
      fail(`접수하지 못했습니다. ${PARKS.phone}으로 전화나 문자 주시면 바로 도와드리겠습니다.`);
      $('go').disabled = false; $('go').textContent = '상담 문의 보내기';
    }
  });
}
