# 0012. 런타임 v0.5: 자리 확인·풀스크린 발표 두 용도에 맞춘 화면, 글꼴·색 체계, Plotly 4.3.0, 그래프 PNG 저장
- 날짜: 2026-12-02
- 상태: 채택

## 맥락
PTSD_study 보고서 01 로 UX 파일럿을 했다(PTSD_study `docs/decisions/0005`, `docs/contexts/2026-12-02-report-ux-pilot.md`).
파일럿은 런타임 사본에서 진행했다.

사용자 지시:
- 두 스킬(gemini-frontend-design, modern-web-guidance)의 기조에 맞춰 개선한다.
- 내용·데이터는 그대로 두고, 텍스트 톤만 고칠 수 있다.
- 보고서 용도는 (1) 분석 결과를 쉽게 확인하기, (2) 풀스크린으로 띄워 발표하기다.

검토 중 사용자가 정한 것:
- 세리프 대신 깔끔한 고딕을 쓴다.
- 본문은 흰 바탕이다.
- 제목 띠는 연한 청색, 탭 막대는 그보다 밝은 청색이다.
- 왼쪽 아래에 맨 위로 버튼을 둔다.
- Plotly 를 최신판으로 올리되, 별도 파일이 필요 없으면 번들을 나누고, 아니면 전체를 받는다. 이후 전체 번들로 확정했다.
- 모든 그래프에 저장 버튼을 넣는다.

사용자는 파일럿을 승인하고 스킬 반영·설치·push 를 지시했다.

## 결정
`assets/report.html` 을 파일럿 런타임으로 바꾸고, `build_report.py` 는 v0.5.0 이 된다.
1. **레이아웃**:
   - 제목 영역(제목, 부제, 메타 항목)은 스크롤하면 사라진다.
   - 탭은 한 줄 sticky 막대에 둔다. 넘치면 가로 스크롤과 가장자리 흐림 효과(대체 코드 포함)가 생기고, 선택한 탭이 보이게 스크롤된다.
   - 막대 오른쪽에 밝기 전환과 발표 버튼을 둔다.
   - 탭을 바꿀 때 이미 내려와 있었으면 막대 바로 아래에서 시작한다.
2. **발표 모드**(`html[data-mode=present]`):
   - 전체 화면으로 바꾸고 rem 기준 크기를 키운다. 1080p 에서 16 → 22.7px 이다.
   - 표 높이와 그래프 글자·높이·여백, 도식 너비가 함께 커진다.
   - ← → 로 탭을 넘긴다. PageDown/PageUp 은 탭 끝이나 처음에서 다음·이전 탭으로 넘어간다. Esc 로 끝낸다.
   - 바구니와 내보내기 버튼은 숨는다.
3. **글꼴**: IBM Plex Sans KR 한 가족(Google Fonts)을 쓰고, 글자 크기는 13/16/21/36 네 단계다. 13px 보다 작은 글자는 없다. 숫자 열은 tabular-nums 로 맞춘다.
4. **색**:
   - 제목 띠 #dbe8f7, 탭 막대 #edf4fc, 본문 흰색이다. 본문 강조색은 초록 #1b6a5a, 띠 위의 상태 표시는 파랑 #2a64c5 다. 고른 행은 형광 노랑이다.
   - 어두운 테마에도 같은 관계로 각자의 단계를 둔다.
   - 색 체계는 artifact-design 의 토큰 패턴을 따른다(`:root` 밝은 값 + `prefers-color-scheme` + `[data-theme]`).
5. **그래프 색**:
   - 범주 `--c1`…`--c8` 은 dataviz 기준 팔레트다. 밝은·어두운 테마 모두 검증 스크립트를 통과했다. 기존 팔레트는 파랑↔보라가 색약에서 ΔE 3.1 로 떨어졌다.
   - 추가 토큰: 중립 계열 `--g1`·`--g2`, 순차 `--seq0`…`--seq3`(밝은 테마는 ColorBrewer Blues, 어두운 테마는 따로 고른 단계).
   - 원시 Plotly spec 의 `"--토큰"` 문자열은 그릴 때 해석한다(`tok`). 그래서 테마를 바꾸면 다시 그려진다.
   - spec 의 축 설정은 테마 축 설정에 합친다. 예전에는 덮어써서 어두운 테마에서 격자가 흰색이었다.
6. **표**:
   - 정렬은 머리글 안 버튼과 `th[aria-sort]` 로 한다.
   - 표 영역은 `role=region` 으로 이름을 붙이고, 개수 표시는 `role=status` 로 알린다. 개수 문구는 "필터 결과 a / b행, n행 표시" 다.
   - 머리글 전체를 고정하고, 긴 문장 칸은 정확히 두 줄 보인다. 범위 표시는 "lo ~ hi" 다.
7. **기본 `<dialog>`**: 복사 대화상자와 그림 라이트박스를 `showModal` 과 `closedby="any"` 로 바꾸고, Safari 용 대체 코드를 넣었다.
8. **맨 위로 버튼**: modern-web-guidance `scroll-position-aware-elements` 를 따랐다.
   - CSS scroll-state 쿼리로 보이고, 지원하지 않는 브라우저에서는 IntersectionObserver 로 대체한다.
   - 누르면 초점이 제목으로 간다. 모바일에서는 바구니 위에 둔다.
9. **Plotly 4.3.0 전체 번들**(cdnjs):
   - 2주 이상 된 판 가운데 최신이다.
   - 부분 번들은 CDN 전송만 약 1 MB 줄고 HTML 크기는 같다. trace 종류에 대한 의존이 생기므로 쓰지 않는다.
   - Plotly 3 이후 대응으로 문자열 title 을 `{text}` 로 자동 변환한다(`t3`). `showSendToCloud`·`showEditInChartStudio` 는 끈다. 번들에 scattergl 이 없으면 SVG 로 대체한다(`glOK`).
10. **그래프 PNG 저장**: 모든 그래프 도구 막대에 'PNG 로 저장'(2배) 버튼을 둔다.
    - `Plotly.toImage` 로 그림을 만든 뒤 `saveFile` 로 저장한다. 그래서 Artifact 에서는 `downloads`, 로컬에서는 바로 내려받기로 동작한다.
    - Plotly 기본 카메라는 Artifact 에서 막혀 뺐다.
11. **문구**:
    - 런타임 문자열에서 띄운 대시를 없앴다. 검토 Markdown 은 `- **label**: 선택 (설명)` 형식이다.
    - SKILL.md 에 spec 문구 규칙(띄운 em-dash, 가운뎃점 메타 나열 금지)을 넣었다.

## 근거
- **외부 지침**:
  - gemini-frontend-design: 글자 4단계·13px, 한 줄 내비게이션, 장식 제거, 전환 효과 속성 명시.
  - modern-web-guidance: dialog, tabs 스크롤 패턴, sortable-table, dark-mode-toggle, slider, scroll-position-aware-elements. 검색은 모두 텔레메트리를 끄고 실행했다.
  - Anthropic frontend-design: 주제 근거와 화면 비평.
  - dataviz: 팔레트 검증 스크립트.
  - artifact-design: CSP, 테마 토큰, 안전 영역.
- **비교 데모**(PTSD_study `reports/demo_chart_frameworks.html`): Plotly 2·4, ECharts 6, Vega-Lite 6, Chart.js 4, Observable Plot.
  - 지금 쓰는 상호작용(올가미, 2만 점 WebGL 선택, 표 연동)을 모두 지원하는 것은 Plotly 뿐이었다.

## 결과/영향
- **검사**:
  - `tests/test_build_report.py` 에 세 가지를 추가했다: 13px 미만 글자 금지, `transition:all` 금지, Plotly 4.3.0 전체 번들.
  - `tests/browser_check.mjs` 는 정렬 버튼·개수 문구·Markdown 형식을 갱신했고, 새 기능 5개(PNG 버튼, 기본 dialog, 밝기, 발표, 맨 위로)를 검사한다.
  - 결과는 analysis 35/35, literature 5/5, explainer 6/6, trimmed 5/5 다.
- **기존 spec 은 그대로 동작한다.** 문자열 title 은 자동 변환된다. hex 색은 그대로 쓰이지만 테마 대응을 원하면 토큰으로 바꾼다.
- **보는 사람에게 생긴 저장 값**: `ir:theme` 이다(모든 보고서 공통, 시스템과 다를 때만 저장).
- **사용자가 따로 할 일**: claude.ai 계정 사본(zip 업로드)과 서버 사본(pull)을 갱신한다.
- 관련: [[contexts/2026-12-02-runtime-v05]], [[decisions/0011]]
