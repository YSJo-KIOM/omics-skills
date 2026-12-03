# 0015. 배포용 zip 은 모두 `dist/` 에 모은다
- 날짜: 2026-12-03
- 상태: 채택 ([[decisions/0009]] 의 위치를 바꾼다)

## 결정
- claude.ai 업로드용 zip 을 저장소 루트가 아니라 `dist/` 에 커밋한다: `dist/interactive-report.zip`, `dist/literature-survey-chat-for-claude.zip`.
- `.gitignore` 는 `dist/*` 를 빼되 `!dist/*.zip` 으로 zip 만 추적한다. `dist/` 의 예시 Artifact HTML 같은 로컬 산출물은 계속 추적하지 않는다.
- interactive-report 의 zip 명령(README)과 `tests/test_build_report.py` 의 zip 경로를 `dist/` 로 바꿨다. 로컬에 있던 10월의 옛 `dist/interactive-report.zip` 은 루트의 최신본으로 바꿨다.

## 이유
- 사용자 지시 (2026-12-03): "github에 dist 폴더 만들고, 그 쪽에 zip 파일들 다 모아줘. 그 다음 main에 push"
- zip 이 여럿이 되면서 루트에 흩어지지 않게 한 곳에 모은다.

## 관련
[[decisions/0009]], [[decisions/0014]]
