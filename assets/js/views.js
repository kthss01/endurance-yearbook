// 사이트 조회수(오늘·이번 주·이번 달·누적) 표시
// GitHub Pages는 정적 호스팅이라 서버 집계가 없어서 Abacus 무료 카운터 API(https://abacus.jasoncameron.dev)를 쓴다.
// - /hit 는 카운터를 1 올리고(없으면 만들고) 새 값을 돌려주고, /get 은 값만 읽는다(없으면 404).
// - 같은 브라우저 탭 세션에서는 한 번만 센다(새로고침 중복 방지).
// - 로컬 미리보기(localhost 등)에서는 세지 않고 읽기만 한다.
// - 기간 경계는 한국 시간(KST) 기준이며, 카운터는 6개월 동안 접근이 없으면 서비스에서 만료된다.
(() => {
  const API = "https://abacus.jasoncameron.dev";
  const NAMESPACE = "kthss01-endurance-yearbook";
  const SESSION_FLAG = "yearbook-view-counted";
  const box = document.getElementById("views");
  if (!box) return;

  // KST 기준 연·월·일
  const kst = () => {
    const parts = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Seoul", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(new Date());
    const get = (t) => Number(parts.find((p) => p.type === t).value);
    return { y: get("year"), m: get("month"), d: get("day") };
  };
  // ISO 주차(월요일 시작) → { year, week }
  const isoWeek = ({ y, m, d }) => {
    const date = new Date(Date.UTC(y, m - 1, d));
    const day = date.getUTCDay() || 7;
    date.setUTCDate(date.getUTCDate() + 4 - day); // 그 주의 목요일
    const yearStart = new Date(Date.UTC(date.getUTCFullYear(), 0, 1));
    return { year: date.getUTCFullYear(), week: Math.ceil(((date - yearStart) / 86400000 + 1) / 7) };
  };
  const pad = (n) => String(n).padStart(2, "0");

  const today = kst();
  const wk = isoWeek(today);
  const COUNTERS = [
    { id: "day", label: "오늘", key: `d-${today.y}${pad(today.m)}${pad(today.d)}` },
    { id: "week", label: "이번 주", key: `w-${wk.year}-${pad(wk.week)}` },
    { id: "month", label: "이번 달", key: `m-${today.y}${pad(today.m)}` },
    { id: "total", label: "누적", key: "total" },
  ];

  const isLocal = /^(localhost|127\.0\.0\.1|\[::1\]|.*\.localhost)$/.test(location.hostname) || location.protocol === "file:";
  let counted = false;
  try { counted = sessionStorage.getItem(SESSION_FLAG) === "1"; } catch { /* 저장소를 못 쓰면 매번 센다 */ }
  const shouldHit = !isLocal && !counted;

  // 자리 먼저 그리기
  box.innerHTML = `<span class="views-title">VIEWS</span>` + COUNTERS.map((c) => `<div class="views-cell" data-view="${c.id}"><span>${c.label}</span><b>—</b></div>`).join("");

  const fetchValue = async (key) => {
    const res = await fetch(`${API}/${shouldHit ? "hit" : "get"}/${NAMESPACE}/${key}`);
    if (res.status === 404) return 0; // 읽기 전용일 때 아직 만들어지지 않은 카운터
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return (await res.json()).value;
  };

  Promise.allSettled(COUNTERS.map((c) => fetchValue(c.key))).then((results) => {
    let ok = 0;
    results.forEach((r, i) => {
      const cell = box.querySelector(`[data-view="${COUNTERS[i].id}"] b`);
      if (r.status === "fulfilled" && Number.isFinite(r.value)) {
        cell.textContent = new Intl.NumberFormat("ko-KR").format(r.value);
        ok++;
      }
    });
    if (shouldHit && ok > 0) {
      try { sessionStorage.setItem(SESSION_FLAG, "1"); } catch { /* 무시 */ }
    }
    if (ok === 0) box.classList.add("views-error");
  });
})();
