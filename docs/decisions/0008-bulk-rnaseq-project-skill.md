# 0008. bulk-rnaseq-project 스킬: 분석은 담지 않고 fork 와 feedback 만
- 날짜: 2026-11-17
- 상태: 채택

## 결정
- Bulk RNA-seq reference 파이프라인(`/ys_data1/Omics_pipelines/Bulk_RNAseq_reference`)의 입구를 스킬로 둔다: `plugins/omics-skills/skills/bulk-rnaseq-project/`.
- 스킬이 하는 일은 셋뿐이다: reference 를 찾는다 → 프로젝트 폴더에 fork 한다 (`scripts/new_project.py`) → 끝나면 개선을 되돌린다 (`scripts/improvements.py`, `docs/feedback_loop.md`).
- 분석 절차·기본값·명령 옵션은 스킬에 적지 않는다. fork 의 `pipeline/README.md` 가 유일한 설명서다.
- 스크립트는 번들에 넣지 않고 reference 의 원본 경로에서 실행한다. 경로는 환경변수 `BULK_RNASEQ_REFERENCE` 로 바꿀 수 있고 기본값은 이 PC 의 경로다.
- 스킬 파일은 `SKILL.md` 하나다. claude.ai 업로드용 zip 은 만들지 않는다 (cloud 세션에는 reference 가 없다).
- 이 PC 에는 `~/.claude/skills/bulk-rnaseq-project` 링크로 설치한다 (reference 가 이 PC 에만 있다). 플러그인으로도 받게 되면 링크를 지운다.

## 이유
- 사용자 지시 (2026-11-17): "스킬에는 분석 자체보다는 fork 를 시키고 feedback 시키는 것을 담은 것을 만들어줘."
- 재현성과 프로젝트 전용 수정은 fork 가 맡고, 경로를 외우지 않고 시작하는 것은 스킬이 맡는다. 스킬이 reference 를 직접 실행하면 reference 를 고칠 때 진행 중인 프로젝트의 결과가 달라진다.
- 스킬이 기대는 것은 스크립트 두 개와 문서 두 개의 이름뿐이라, reference 의 분석 내용이 바뀌어도 스킬을 고칠 일이 없다.
  그 이름들이 바뀌면 reference 의 `tests/run_all.sh` 가 알려 준다.
- 혼동을 막으려고 같은 날 범용 `bulk-rnaseq` 스킬(K-Dense-AI/scientific-agent-skills)을 이 PC 에서 지웠다 (사용자 지시).

## 관련
[[decisions/0002]], [[decisions/0004]], [[contexts/2026-11-17-bulk-rnaseq-project-skill]]
reference 쪽 기록: `/ys_data1/Omics_pipelines/Bulk_RNAseq_reference/docs/decisions/0025-loop-fork-plus-thin-skill.md`
