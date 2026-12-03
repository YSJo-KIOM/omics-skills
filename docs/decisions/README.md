# Decisions (ADR-lite)

파일당 결정 하나. 파일명 `NNNN-제목.md`. 형식:

```
# NNNN. 제목
- 날짜: YYYY-MM-DD
- 상태: 채택 | 대체됨(→NNNN) | 폐기
## 결정
## 이유
## 관련
```

## 색인
| # | 제목 | 날짜 | 상태 |
|---|---|---|---|
| [0001](0001-github-repo-private.md) | 스킬 저장소: YSJo-KIOM/omics-skills (비공개) | 2026-10-12 | 채택 |
| [0002](0002-inventory-first-per-pipeline.md) | 인벤토리 먼저, 스킬화는 파이프라인별 개별 지시로 | 2026-10-12 | 채택 |
| [0003](0003-interactive-report-design.md) | interactive-report 스킬 설계 | 2026-10-12 | 채택 |
| [0004](0004-distribution-plugin-and-claudeai.md) | 배포: 로컬 plugin marketplace, cloud 는 claude.ai 업로드 | 2026-10-12 | 채택 |
| [0005](0005-parameter-widgets.md) | 파라미터 위젯 (조건 변경 → 재계산 → 시각화) | 2026-10-12 | 채택 |
| [0006](0006-local-full-artifact-reduced.md) | 로컬 전체판 + Artifact 축소판 | 2026-10-12 | 채택 |
| [0007](0007-text-full-width.md) | 보고서 본문 글은 전체 폭 | 2026-10-14 | 채택 |
| [0008](0008-bulk-rnaseq-project-skill.md) | bulk-rnaseq-project 스킬: 분석은 담지 않고 fork 와 feedback 만 | 2026-11-17 | 채택 |
| [0009](0009-root-distribution-zip.md) | 배포용 zip 을 저장소 루트에 커밋한다 | 2026-11-17 | 채택 |
| [0010](0010-server-copy-and-link-install.md) | 서버에는 저장소 폴더째 옮기고 interactive-report 는 링크로 설치 | 2026-11-19 | 채택 |
| [0011](0011-summary-tab-five-parts.md) | 요약 탭 다섯 부분 (카드 뜻 괄호 · 방법 도식 + PNG · 핵심 그래프 · 판단 · 쓰는 법), 그림 저장 버튼 | 2026-12-01 | 채택 |
| [0012](0012-runtime-v05-two-uses-ux.md) | 런타임 v0.5: 확인·발표 두 용도 화면, 고딕 한 가족·청색 제목 띠, 발표 모드, Plotly 4.3.0 전체 번들, 그래프 PNG 저장 | 2026-12-02 | 채택 |
| [0013](0013-builder-copies-in-literature-survey-skills.md) | 보고서 빌더의 사본을 싣는 스킬(문헌조사 두 개)이 있다: 빌더를 고치면 같이 갱신한다 | 2026-12-03 | 채택 |
| [0014](0014-literature-survey-chat-zip.md) | literature-survey-chat 의 claude.ai 업로드용 zip 을 싣는다 (플러그인에는 넣지 않음) | 2026-12-03 | 채택 |
| [0015](0015-dist-folder-for-zips.md) | 배포용 zip 은 모두 `dist/` 에 모은다 (0009 의 위치를 바꿈) | 2026-12-03 | 채택 |
