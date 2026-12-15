# Reply language

[简体中文](./README.zh.md) | English

> [DSH Plugins](https://owenzhao.github.io/dsh-plugins/) · my DeepSeek Harness plugin collection

Makes the interface language govern what the model writes.

![DSH Settings → General → Language selector](docs/screenshot.png)

*Real macOS app screenshot: the Language selector whose choice also sets the model's reply language.*

DSH keeps the choice from **设置 → 语言** in the `locale` settings namespace, but
only the client reads it: interface strings, `Intl` formatting, and the translate
tool's target language. The assembled system prompt carries no language
instruction, so the model decides per message. The user's question anchors the
final answer, but the short notes written between tool calls have no anchor and
follow the surrounding English — the prompt, the tool results, and the code being
read. That is why a Chinese conversation can come back with English progress
lines scattered through it.

This plugin registers one system-prompt section whose text is evaluated at every
request assembly. It reads `locale.preference` and states the reply language, so
the setting applies to the model as well as to the interface, and changing it
takes effect on the next message without a restart.

- Applies to every session in the profile, including subagents.
- Contributes nothing when the preference is unset (that setting means "follow the
  browser", which the Host does not observe).
- Carves out code, identifiers, file paths, commands, logs, and commit messages,
  which stay in English.

## Install

```sh
dsh plugin --profile <profile> add @owenzhao_is_here/dsh-reply-language
```

Or open **Plugins → Install** in DSH and enter the package name. No configuration.
