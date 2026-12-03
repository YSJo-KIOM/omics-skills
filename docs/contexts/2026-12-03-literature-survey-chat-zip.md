# 2026-12-03 literature-survey-chat 의 claude.ai zip 을 싣는다

## 왜
- 채팅용 문헌조사 스킬(`/ys_data1/Skills/literature-survey-chat`)의 claude.ai 업로드용 zip 을 GitHub 에서 받을 수 있게 해 달라는 사용자 지시("일단 claude 용은 내 github omics-skills 에 push 해줘").
- 결정은 [[decisions/0014]] 다.

## 한 일
- `literature-survey-chat-for-claude.zip`(그쪽 0.3.4, `tools/release.sh` 산출물)을 넣고 README 에 'claude.ai 업로드 전용' 표를 더했다.
- 같은 커밋에 다른 세션이 남긴 미커밋 변경을 넣었다: CLAUDE.md 의 빌더 사본 규칙과 [[decisions/0013]](문헌조사 스킬 두 개가 빌더 사본을 싣는다).
  그쪽 `tools/release.sh` 가 이제 있으므로 이 규칙이 적용된다.

## 다음
- 그쪽 스킬을 고치면 `tools/release.sh` → zip 을 이 저장소의 `dist/` 로 복사 → 커밋 · push.
- GPT 용 zip 은 여기 두지 않는다.

## 추가 (같은 날): zip 을 `dist/` 로 모음
- 사용자 지시로 배포용 zip 두 개(`interactive-report.zip`, `literature-survey-chat-for-claude.zip`)를 `dist/` 로 옮기고 zip 만 추적하게 했다([[decisions/0015]]). main 에 push.
