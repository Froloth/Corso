# Changelog

## 0.22.4 - 2026-12-24

First Corso release, forked from Paseo 0.22.4 ([getpaseo/paseo@54d8ec4c](https://github.com/getpaseo/paseo/commit/54d8ec4c2c9aefa8ea2fc57ad0ace0ceb41e896f)). Earlier history lives in the [Paseo changelog](https://github.com/getpaseo/paseo/blob/main/CHANGELOG.md).

### Added

- Added automatic registration of ACP agent CLIs found on `PATH`, such as Gemini CLI, Qwen Code, Grok, Kimi and Cursor, so their models appear without editing `config.json`

### Changed

- Renamed Paseo to Corso across packages, apps, the CLI (`corso`), environment variables (`CORSO_*`) and the data directory (`~/.corso`)
- Changed the default daemon port to 7373 so Corso can run next to Paseo
- Removed the use of services hosted by the Paseo project; connect over the local network, a VPN, or a relay you host
