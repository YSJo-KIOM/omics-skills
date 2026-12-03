# 0013. 보고서 빌더의 사본을 싣는 스킬이 있다: 빌더를 고치면 같이 갱신한다
- 날짜: 2026-12-03
- 상태: 채택

## 결정
- 문헌조사 스킬 두 개가 interactive-report 의 빌더 두 파일(`scripts/build_report.py`, `assets/report.html`)의 사본을 자기 zip 안에 넣어 배포한다.
  - 로컬(Claude Code)용: `/ys_data1/Skills/literature-survey` → 사본 위치 `skills/literature-survey/vendor/interactive-report/`
  - 채팅용: `/ys_data1/Skills/literature-survey-chat` → 사본 위치 `skills/literature-survey-chat/vendor/interactive-report/`
- 이 저장소에서 위 두 파일 중 하나라도 고쳤으면, 같은 작업 안에서 두 저장소의 `tools/release.sh` 를 다시 돌려 사본과 zip 을 갱신한다.
  사본은 손으로 고치지 않는다. 원본은 항상 이 저장소다.
- 두 저장소에 `tools/release.sh` 가 아직 없으면(2026-12-03 현재 계획서만 있다) 이 규칙은 그 스킬들이 구현된 뒤부터 적용한다. 그 전에는 그쪽 계획서(로컬 11절, 채팅 12절)를 본다.
- spec 형식이나 빌더의 명령줄 인자를 바꾸면 두 스킬의 `report` 명령이 깨질 수 있다. 바꾸기 전에 두 저장소의 검사(로컬 T8, 채팅 C8)를 돌린다.

## 이유
- 사용자 지시 (2026-12-03): 문헌조사 스킬에 보고서 빌더를 같이 배포하되 "내 컴퓨터 내에 보고서 스킬 관리하는 프로젝트 쪽에, 같이 업데이트 해주라고 명시해줘."
- 동료는 claude.ai 채팅에서 zip 하나만 올려 쓴다. 올린 스킬 두 개가 서로를 찾는지 확인되지 않아 사본을 넣기로 했다.
- 사본은 낡을 수 있으므로 원본 쪽에 갱신 의무를 적고, 사본 쪽에는 "원본과 같은가" 검사를 둔다.

## 관련
[[decisions/0009]], `/ys_data1/Skills/literature-survey/docs/decisions/0007`, `/ys_data1/Skills/literature-survey-chat/docs/decisions/0002`
