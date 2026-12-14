# Endurance Yearbook

달리고, 타고, 헤엄치고, 여행한 시간을 연도별로 정리하는 개인 멀티스포츠 연감입니다.

[![Deploy GitHub Pages](https://github.com/kthss01/endurance-yearbook/actions/workflows/pages.yml/badge.svg)](https://github.com/kthss01/endurance-yearbook/actions/workflows/pages.yml)

**사이트 보기 → <https://kthss01.github.io/endurance-yearbook/>**

## 목표

- Strava에서 연간 활동 통계를 계산합니다.
- Google Docs의 공식 기록과 준비·회고 내용을 보완합니다.
- 개인 사진 보관본에서 풍경·기록 사진을 골라 이벤트에 연결합니다(개인 SNS 원문은 링크하지 않습니다).
- 완주뿐 아니라 DNF, 컷오프, 취소, 종목 변경도 기록합니다.
- 2025년과 2026년을 같은 기준으로 비교합니다.

## 데이터 원칙

- 공개 저장소에는 정제한 통계와 선별한 이미지만 포함합니다.
- Strava 전체 내보내기, GPX 원본, 로그인·팔로워 정보는 포함하지 않습니다.
- 공식 기록과 GPS 기록은 별도 필드로 유지합니다.
- 이미지의 위치정보와 타인의 개인정보를 확인한 뒤 공개합니다.

## 구조

```text
data/<year>/summary.json   연간·월별·종목별 통계
data/<year>/events.json    주요 대회와 도전
data/<year>/journeys.json  여러 날에 걸친 여행과 종주
assets/images/<year>/      공개 검토가 끝난 이미지
docs/                      데이터·디자인·검토 문서
scripts/                   통계 생성과 데이터 검증 도구
```

## GitHub Pages 배포

- 주소: <https://kthss01.github.io/endurance-yearbook/>
- 방식: GitHub Actions 배포(저장소 **Settings → Pages → Source: GitHub Actions**)
- 워크플로: [`.github/workflows/pages.yml`](.github/workflows/pages.yml)

### 배포 흐름

1. `main` 브랜치에 push하면 `Deploy GitHub Pages` 워크플로가 실행됩니다.
2. `scripts/validate_data.py`로 2025·2026 JSON 데이터를 검증합니다. 검증에 실패하면 배포하지 않습니다.
3. 공개 대상 파일만 깨끗한 `_site` 디렉터리로 복사합니다.
4. Pages 아티팩트를 올리고 `github-pages` 환경에 배포합니다.

수동 배포는 **Actions → Deploy GitHub Pages → Run workflow**에서 실행합니다.

### 공개되는 파일

| 포함 | 제외 |
| --- | --- |
| `index.html` | `docs/` 작업 문서 |
| `assets/` | `scripts/` 생성·검증 도구 |
| `data/` | Strava 원본 내보내기, 저장소 이력 |

### 조회수

사이트 상단 바에 오늘·이번 주·이번 달·누적 조회수를 표시합니다(좁은 화면에서는 오늘·누적만)([`assets/js/views.js`](assets/js/views.js)).

- GitHub Pages에는 서버 집계가 없어 무료 카운터 API [Abacus](https://abacus.jasoncameron.dev)를 씁니다(네임스페이스 `kthss01-endurance-yearbook`).
- 같은 탭에서 새로고침한 것은 한 번만 셉니다. 순방문자 수가 아니라 대략적인 조회수입니다.
- 기간은 한국 시간 기준이고, 주간은 월요일에 시작하는 ISO 주차입니다.
- 로컬 미리보기에서는 세지 않고 값만 읽습니다.
- 카운터는 6개월 동안 접근이 없으면 서비스에서 만료됩니다.

### 로컬 미리보기

브라우저가 JSON 데이터를 HTTP로 불러오므로 `index.html`을 직접 열면 동작하지 않습니다. 저장소 루트에서 로컬 서버를 띄웁니다.

```powershell
python scripts/validate_data.py
python -m http.server 8000
```

그다음 <http://localhost:8000/>을 엽니다. 자세한 내용은 [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md)를 참고하세요.

