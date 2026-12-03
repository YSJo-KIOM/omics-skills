# 0014. literature-survey-chat 의 claude.ai 업로드용 zip 을 루트에 둔다
- 날짜: 2026-12-03
- 상태: 채택

## 결정
- 채팅용 문헌조사 스킬의 claude.ai 업로드용 zip 을 `dist/literature-survey-chat-for-claude.zip` 으로 커밋한다([[decisions/0009]] 와 같은 방식, 위치는 [[decisions/0015]]).
- 원본은 `/ys_data1/Skills/literature-survey-chat` 다. zip 은 그쪽 `tools/release.sh` 가 `dist/` 에 만든 것을 그대로 복사한다. 이 저장소에서 고치지 않는다.
- Claude Code 플러그인(`plugins/omics-skills/skills/`)에는 넣지 않는다. 채팅(커넥터)용 스킬이고, Claude Code 용 문헌조사는 `/ys_data1/Skills/literature-survey` 에서 따로 개발한다.
- GPT 용 zip(`-for-GPT`)은 여기에 두지 않는다.

## 이유
- 사용자 지시 (2026-12-03): "일단 claude 용은 내 github omics-skills 에 push 해줘"
- GitHub 에서 zip 하나만 받아 claude.ai 에 올릴 수 있다.

## 갱신
원본 저장소에서 `tools/release.sh` → 그쪽 `dist/literature-survey-chat-for-claude.zip` 을 이 저장소의 `dist/` 로 복사 → 커밋. 빌더를 고친 때도 같다([[decisions/0013]]).

## 관련
[[decisions/0009]], [[decisions/0013]], `/ys_data1/Skills/literature-survey-chat/docs/decisions/0009`
