# 2026-11-17 — bulk-rnaseq-project 스킬

## 지금 상태
- `plugins/omics-skills/skills/bulk-rnaseq-project/SKILL.md` 를 만들었다 ([[decisions/0008]]). 파일은 이것 하나다.
- `claude plugin validate .` 통과. README 의 스킬 표와 결정·맥락 색인을 고쳤다.
- **이 PC 에는 링크로 설치했다** (make-slide-ys 와 같은 방식): `~/.claude/skills/bulk-rnaseq-project` → 이 저장소의 스킬 폴더.
  새 세션에서 `bulk-rnaseq-project` 로 보이는 것을 확인했다. 작업 트리를 그대로 읽으므로 SKILL.md 를 고치면 바로 반영된다.
- **커밋·push 는 하지 않았다.** push 해서 플러그인으로도 받게 되면 같은 스킬이 둘(`bulk-rnaseq-project`, `omics-skills:bulk-rnaseq-project`) 보이므로 그때는 링크를 지운다:
  `rm ~/.claude/skills/bulk-rnaseq-project`

## 맥락 / 경위
- Bulk RNA-seq 파이프라인들을 하나의 reference 로 통합하는 작업(그 저장소의 `docs/contexts/2026-11-17-integration-build.md`)의 마지막 단계다.
  "skill 로 만들지, 프로젝트마다 fork 할지" 를 사용자와 정했고, 답은 fork + 얇은 스킬이다.
- 스킬은 reference 의 스크립트를 원본 경로에서 실행한다 (Manuscript_pipeline 과 같은 방식). 기본 경로는 이 PC 의 것이고 `BULK_RNASEQ_REFERENCE` 로 바꾼다.
- 범용 `bulk-rnaseq` 스킬은 사용자 지시로 지웠다: `~/.claude/skills/bulk-rnaseq` 링크, `~/.agents/skills/bulk-rnaseq`, `~/.agents/.skill-lock.json` 의 항목.
  되살리려면 `npx skills add K-Dense-AI/scientific-agent-skills --skill bulk-rnaseq -g`.

## 다음 할 일 / 미해결
- 커밋·push 여부는 사용자가 정한다. 이 스킬은 이 PC 전용이라 push 하지 않아도 쓰는 데 지장이 없다 (저장소 이력에 남기려면 커밋).
- 첫 실제 프로젝트에서 "RNA-seq 분석" 요청에 이 스킬이 잡히는지 본다. 안 잡히면 description 의 trigger 문구를 고친다.
