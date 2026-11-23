# 0010. 서버에는 저장소 폴더째 옮기고 interactive-report 는 링크로 설치한다
- 날짜: 2026-11-19
- 상태: 채택 (서버에서 설치는 아직 확인하지 않음)

## 결정
- 새 서버(Ubuntu 24.04, `Server_pipelines` 로 세팅한 서버)에는 이 저장소의 작업 폴더를 `.git` 과 함께 묶어 파일로 옮긴다.
  `.gitignore` 된 `inventory/`, `dist/`, `__pycache__` 는 넣지 않는다.
- 서버에서 interactive-report 는 플러그인이 아니라 **링크**로 설치한다:
  `~/.claude/skills/interactive-report` → 옮긴 저장소의 `plugins/omics-skills/skills/interactive-report`.
  이 PC 에 bulk-rnaseq-project 를 설치한 것과 같은 방식이다.
- bulk-rnaseq-project 는 서버에 설치하지 않는다 (reference 파이프라인이 그 서버에 없다). 폴더에는 들어 있다.

## 이유
- 사용자 지시 (2026-11-19): "이 컴퓨터의 interactive report 스킬과 관련 프로젝트도 옮겨줘. 이미 앞에서 migration을 했으니 이 스킬관련된 것만 옮겨줘."
  옮기는 방법(묶음, 링크 설치)은 Claude 가 골랐다.
- 저장소가 private 이라 플러그인으로 받으려면 서버에서 `gh auth login` 이 필요하다 ([[decisions/0001]], [[decisions/0004]]). 링크는 그것 없이 된다.
- 커밋하지 않은 작업(bulk-rnaseq-project 스킬, 결정 0008, 맥락 노트)이 있어 clone 으로는 다 가지 않는다.
- `inventory/` 는 이 PC 의 경로와 보안 점검 내용이라 다른 컴퓨터로 옮기지 않는다.
- 링크는 작업 폴더를 그대로 읽는다. 서버에서 스킬을 고치면 바로 반영되고 사본이 둘로 갈리지 않는다.

## 관련
[[decisions/0004]], [[decisions/0008]], [[contexts/2026-11-19-move-to-server]]
