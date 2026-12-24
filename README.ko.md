<h1 align="center">Corso</h1>

<p align="center">
  <a href="README.md">English</a> ·
  <a href="README.ko.md">한국어</a>
</p>

<p align="center">Claude Code, Codex, Copilot, OpenCode, Pi, Gemini CLI, Qwen Code, Grok, Kimi, Cursor 등 ACP 에이전트를 위한 하나의 인터페이스</p>

내 컴퓨터에서 코딩 에이전트를 여러 개 함께 돌리고, 데스크톱·휴대폰·브라우저·터미널에서 지켜보고 지시합니다.

Corso는 Mohamed Boudra가 만든 [Paseo](https://github.com/getpaseo/paseo)(Apache-2.0)의 포크이고, 코드 대부분은 Paseo의 것입니다. Paseo 프로젝트와 관계가 없고 Paseo의 승인을 받은 것도 아닙니다. 바뀐 점은 [NOTICE](NOTICE)에 있습니다.

- **셀프 호스팅:** 에이전트는 평소 쓰는 도구, 설정, 스킬이 있는 내 컴퓨터에서 돌아갑니다.
- **최신 모델 전부:** Claude(Fable 5.2, Opus 5.6, Sonnet 5.6, Haiku 5.5), Codex 모델 목록, 그리고 설치된 각 에이전트 CLI가 알려 주는 모델을 그대로 씁니다. `PATH`에 있는 ACP 에이전트는 설정 없이 바로 나타납니다.
- **외부 서비스 없음:** Paseo 프로젝트가 운영하는 서버를 부르지 않습니다. 같은 네트워크, Tailscale 같은 VPN, 또는 직접 띄운 relay로 연결합니다.
- **여러 기기:** iOS, Android, 데스크톱, 웹, CLI.
- **음성:** 음성 모드에서 작업을 말로 지시하거나 문제를 함께 짚어 볼 수 있습니다.

## 시작하기

Corso는 에이전트를 관리하는 로컬 서버(데몬)를 띄우고, 데스크톱 앱·모바일 앱·웹 앱·CLI가 여기에 붙습니다.

### 준비

- Node.js 22.16 이상, npm 11
- 로그인까지 마친 에이전트 CLI 하나 이상
  - [Claude Code](https://docs.anthropic.com/en/docs/claude-code), [Codex](https://github.com/openai/codex), [GitHub Copilot](https://github.com/features/copilot/cli/), [OpenCode](https://github.com/anomalyco/opencode), [Pi](https://pi.dev)
  - 실행 파일이 `PATH`에 있으면 자동으로 잡히는 ACP 에이전트: Gemini CLI(`gemini`), Qwen Code(`qwen`), Grok(`grok`), Kimi(`kimi`), Cursor(`cursor-agent`), Kiro(`kiro-cli`) 등. [docs/custom-providers.md](docs/custom-providers.md#acp-providers) 참고.

### 소스에서 빌드

```bash
git clone https://github.com/Froloth/Corso.git
cd Corso
npm ci
npm run build:server
```

데몬과 클라이언트 실행:

```bash
npm run dev             # 127.0.0.1:7374 에 개발용 데몬 (홈은 .dev/corso-home)
npm run dev:app         # 개발용 데몬에 붙는 Expo 웹/모바일 클라이언트
npm run dev:desktop     # Electron 데스크톱 앱
```

일반 데몬은 `~/.corso` 와 포트 `7373`을 씁니다. 6767을 쓰는 Paseo와 함께 띄워도 부딪히지 않습니다.

### Docker

```bash
docker build -f docker/base/Dockerfile -t corso .
docker run -d --name corso \
  -p 7373:7373 \
  -e CORSO_PASSWORD=change-me \
  -v "$PWD/corso-home:/home/corso" \
  -v "$PWD:/workspace" \
  corso
```

[docs/docker.md](docs/docker.md) 참고.

## CLI

```bash
corso run --provider claude/opus-5.6 "implement user authentication"
corso run --provider codex --worktree feature-x "implement feature X"
corso run --provider gemini "summarize the open TODOs"

corso ls                           # 실행 중인 에이전트 목록
corso attach abc123                # 실시간 출력 보기
corso send abc123 "also add tests" # 후속 지시 보내기

corso --host workstation.local:7373 run "run the full test suite"
```

[public-docs/cli.md](public-docs/cli.md) 참고.

## 개발

- `packages/server`: 데몬(에이전트 프로세스, WebSocket API, MCP 서버)
- `packages/app`: Expo 클라이언트(iOS, Android, 웹)
- `packages/cli`: `corso` CLI
- `packages/desktop`: Electron 데스크톱 앱
- `packages/relay`: 직접 띄우는 relay용 전송·암호화 패키지

```bash
npm run build:server   # protocol, client, server, CLI
npm run typecheck
npm run lint
```

기여자 문서는 [docs/](docs/)에 있습니다. [docs/development.md](docs/development.md)부터 보세요.

## 라이선스

Apache-2.0. Paseo의 코드(Copyright (c) 2025-present Mohamed Boudra)를 포함합니다. [LICENSE](LICENSE)와 [NOTICE](NOTICE)를 보세요.
