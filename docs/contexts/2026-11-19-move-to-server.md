# 2026-11-19 — 서버로 옮김

## 지금 상태
- 이 저장소를 새 서버로 옮길 묶음을 만들었다 ([[decisions/0010]]). 기존 PC 의 `/ys_data1/Server_pipelines/dist/Omics_skills.tgz`. 사용자가 SFTP 로 올린다.
- 든 것: 작업 폴더 전체와 `.git` (커밋하지 않은 변경 포함). 뺀 것: `inventory/`, `dist/`, `__pycache__`.
- 서버에서 (Claude 를 쓰는 계정으로, sudo 없이):
  ```bash
  tar -xzf ~/Omics_skills.tgz -C ~
  mkdir -p ~/.claude/skills
  ln -sfn ~/Omics_skills/plugins/omics-skills/skills/interactive-report ~/.claude/skills/interactive-report
  python3 ~/Omics_skills/tests/test_build_report.py     # 확인
  ```
  Claude 를 새로 시작하면 `interactive-report` 스킬이 보인다.
- 기존 PC 에서 확인한 것: 묶음을 임시 폴더에 풀어 위 링크를 만들고, 링크 경로로 예시 보고서가 빌드되는 것과 `tests/test_build_report.py` 통과.
  **서버에서 실제로 설치되는지는 아직 확인하지 못했다.**

## 알아 둘 것
- 서버에서는 스킬 이름이 `interactive-report` 다 (기존 PC 의 플러그인은 `omics-skills:interactive-report`).
  빌더 경로: `~/Omics_skills/plugins/omics-skills/skills/interactive-report/scripts/build_report.py`.
  `Server_pipelines` 의 보고서에 적힌 재생성 명령은 기존 PC 의 플러그인 경로이므로 서버에서는 이 경로로 바꿔 쓴다.
- claude.ai 계정에 올려 둔 사본은 v0.2.0 이다 (이 저장소는 v0.3.1). 서버에 `anthropic-skills:interactive-report` 가 보이면 그것은 예전 판이다.
  루트의 `interactive-report.zip` 을 계정에 다시 올리면 맞춰진다 (README 의 cloud 세션 항목).
- 서버로 옮긴 Claude 설정에는 `omics-skills@omics-skills` 플러그인이 켜져 있고 marketplace 는 GitHub 이다.
  서버에서 `gh auth login` 을 해 플러그인으로도 받아지면 같은 스킬이 둘 보인다. 그때는 링크를 지운다: `rm ~/.claude/skills/interactive-report`.
- 빌더는 python3 만 있으면 된다. node 가 없으면 위젯 스크립트 문법 검사를 건너뛴다는 경고만 나온다.
  `tests/browser_check.mjs` 는 google-chrome 과 Node 22 이상이 있어야 한다.
- 기존 PC 의 저장소와 서버의 사본은 이제 따로 간다. 맞추려면 push / pull (서버에서 하려면 gh 로그인).

## 다음 할 일 / 미해결
- 서버에서 설치 확인.
- 커밋·push 는 여전히 하지 않았다 ([2026-11-17 노트](2026-11-17-bulk-rnaseq-project-skill.md)와 같음). 이번에 더한 결정 0010 과 이 노트도 커밋하지 않은 상태다.
