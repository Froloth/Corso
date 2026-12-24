# 更新日志

## 0.22.4 - 2026-12-24

Corso 的首个版本，基于 Paseo 0.22.4（[getpaseo/paseo@54d8ec4c](https://github.com/getpaseo/paseo/commit/54d8ec4c2c9aefa8ea2fc57ad0ace0ceb41e896f)）。更早的记录见 [Paseo 更新日志](https://github.com/getpaseo/paseo/blob/main/CHANGELOG.md)。

### 新增

- 自动注册 `PATH` 中的 ACP 智能体 CLI，例如 Gemini CLI、Qwen Code、Grok、Kimi 和 Cursor，无需编辑 `config.json` 即可使用其模型

### 变更

- 将 Paseo 更名为 Corso，涵盖软件包、应用、CLI（`corso`）、环境变量（`CORSO_*`）和数据目录（`~/.corso`）
- 默认守护进程端口改为 7373，可与 Paseo 同时运行
- 不再使用 Paseo 项目托管的服务；请通过局域网、VPN 或自建 relay 连接
