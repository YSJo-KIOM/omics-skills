---
name: bulk-rnaseq-project
description: Start, resume, or wrap up a bulk RNA-seq analysis project on ysjo's reference pipeline (Bulk_RNAseq_reference). This skill holds no analysis steps of its own — it forks the reference into the project folder (pipeline/, CLAUDE.md, config.yaml, improvements.tsv), hands over to the fork's README for the actual analysis, and at the end feeds improvement candidates and fork code changes back to the reference (harvest, classify, promote). Use whenever the user wants bulk RNA-seq / transcriptome / DESeq2 / DEG / GSEA analysis of a count matrix or FASTQ files, says RNA-seq 분석, RNA-seq 프로젝트 시작, 전사체 분석, bulk RNA-seq, reference 파이프라인, 파이프라인 fork, or asks to collect, feed back or promote pipeline improvements (개선 수확, 개선 후보, 피드백, 승격, improvements.tsv).
---

# bulk-rnaseq-project

Bulk RNA-seq 프로젝트의 **시작(fork)** 과 **끝(feedback)** 만 맡는다.
분석 방법은 여기에 없다. fork 안의 `pipeline/README.md` 가 유일한 설명서이고, 분석 절차·기본값·명령 옵션은 거기서 읽는다.
이 스킬에 그런 내용을 옮겨 적지 않는다 (reference 가 바뀌어도 스킬을 고칠 일이 없게).

## reference 찾기

```bash
REF="${BULK_RNASEQ_REFERENCE:-/ys_data1/Omics_pipelines/Bulk_RNAseq_reference}"
test -f "$REF/scripts/new_project.py" && git -C "$REF" log -1 --format='reference %h %s'
```

없으면 멈추고 사용자에게 reference 저장소의 위치를 묻는다 (환경변수 `BULK_RNASEQ_REFERENCE` 로 지정). 다른 파이프라인이나 일반 지식으로 대신하지 않는다.

## 지금 상황 → 할 일

| 상황 | 할 일 |
|---|---|
| 작업 폴더에 `pipeline/` 과 `CLAUDE.md` 가 있다 | 이미 프로젝트다. `CLAUDE.md` → `pipeline/README.md` 순서로 읽고 그대로 따른다 |
| 그런 것이 없고, 사용자가 RNA-seq 분석을 하려 한다 | **1. 시작** |
| 분석이 끝났다, 개선을 모으자고 한다, 또는 지금 reference 에 반영하자고 한다 | **3. 끝** |
| 작업 폴더가 reference 자체다 | 프로젝트가 아니다. reference 의 `CLAUDE.md` 를 따른다 |

## 1. 시작 (fork)

1. 프로젝트 폴더를 정한다. 사용자가 말하지 않았으면 지금 작업 폴더로 할지 한 번 확인한다.
2. `python3 "$REF/scripts/new_project.py" <프로젝트 폴더>` (선택지는 `--help`).
   프로젝트 폴더에 `pipeline/` (reference 의 git clone), `CLAUDE.md`, `config.yaml`, `improvements.tsv`, `docs/` 가 생긴다.
3. 출력에 "reference 에 커밋하지 않은 변경" 경고가 있으면 사용자에게 알린다 (fork 에는 커밋된 내용만 들어간다).
4. 프로젝트 폴더의 `CLAUDE.md` 와 `pipeline/README.md` 를 읽고, 그 문서대로 분석을 진행한다. 사용자에게 물을 것도 그 문서에 있다.
   프로젝트 폴더가 지금 작업 폴더와 다르면, 다음부터는 그 폴더에서 Claude Code 를 열어야 `CLAUDE.md` 가 자동으로 읽힌다고 알린다.

## 2. 진행 중 (기록)

규칙은 프로젝트 `CLAUDE.md` 에 있다. 요지는 둘이다.
- `pipeline/` 을 고쳤거나, 파이프라인의 한계를 돌아갔거나, 사용자가 기본값을 고치게 했으면 **그 자리에서** `improvements.tsv` 에 한 줄 적는다.
- reference 저장소를 프로젝트 세션이 직접 편집하지 않는다. 프로젝트 전용 코드는 `analysis/` 에 둔다.
- 사용자가 진행 중에 "이거 reference 에 반영해" 라고 하면 끝까지 기다리지 않는다. 기록한 뒤 바로 **3. 끝** 의 4번(agent 승격)을 한다.

## 3. 끝 (feedback)

1. `python3 "$REF/scripts/improvements.py"` — 등록된 모든 프로젝트의 열린 후보와 fork 의 코드 상태를 보여 준다.
   fork 가 고친 코드 전체는 `--diff <프로젝트 이름>`, 형식 검사는 `--check`.
2. 코드가 바뀌었는데 기록이 없는 fork 는 diff 를 읽고 빠진 후보를 그 프로젝트의 `improvements.tsv` 에 채운다.
3. 후보를 사용자와 분류한다 (promoted · project-only · rejected). 분류와 승격 절차는 `"$REF/docs/feedback_loop.md"` 를 읽고 따른다.
4. 승격은 reference 를 고치는 일이다. 사용자가 반영하자고 할 때만 한다. reference 세션을 따로 열지 않고, **reference 폴더에서 일하는 agent 를 띄워** 맡긴다.
   절차와 agent 에게 넘길 것은 `"$REF/docs/feedback_loop.md"` 의 '프로젝트 세션에서 바로 승격 (agent)' 절에 있다. agent 가 돌려준 커밋·테스트 결과를 사용자에게 알린다.

## 하지 않는 것

- 분석 절차를 이 스킬이나 일반 지식으로 지어내지 않는다. `pipeline/README.md` 에 없는 것은 사용자에게 묻는다.
- reference 의 코드를 손으로 복사하지 않는다. fork 는 `new_project.py` 로만 만든다.
- reference 를 직접 실행해 프로젝트 결과를 만들지 않는다 (프로젝트는 자기 fork 의 코드 버전에 묶여야 한다).
