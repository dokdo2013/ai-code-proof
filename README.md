# AI Code Proof — AI 흔적 검증 (aicode.haenu.com)

GitHub 공개 저장소가 AI 코딩 도구로 쓰였는지 **커밋 증거**로 확인하는 무료 웹 도구입니다.

- 라이브: https://aicode.haenu.com/
- 서버 없음: 브라우저가 `api.github.com`을 직접 호출해 계산합니다. 입력·토큰 저장 없음.

## 무엇을 보나

| 증거 | 어디서 |
|---|---|
| AI 공동작성 서명 (`Co-Authored-By: Claude/Copilot/Cursor …`) | 최근 커밋 100건 메시지 |
| AI 봇 작성자·커미터 (copilot, devin, aider …) | 커밋 작성자·커미터 정보 |
| AI 도구 설정 파일 (`.cursorrules`, `CLAUDE.md`, `.github/copilot-instructions.md`, `.windsurfrules`, `AGENTS.md` …) | git tree |

결과: 0~100점 AI 흔적 점수 + A~D 등급 + 근거 목록 + README용 SVG 배지(브라우저에서 생성).

> 확률적 "AI 판별"이 아니라 증거 기반 추정입니다. 흔적이 없어도 AI를 썼을 수 있고, 흔적이 있어도 사람이 고쳤을 수 있습니다.

## 빌드

```bash
node build.mjs            # dist/ 생성
```

`dist/`는 Cloudflare Pages(`ai-code-proof`)에 그대로 배포됩니다.

## Pro Verification Report Kit ($15)

Turn a free scan into an investor- or client-ready AI-authorship evidence report: 7-section template, score interpretation table, honest-limits wording, badge workflow.

https://slateindex.gumroad.com/l/ai-code-proof-pro-kit
