"""Read only the practice repository's .env; never print credentials."""
from pathlib import Path
from dotenv import dotenv_values
from openai import OpenAI

ENV_PATH = Path(__file__).resolve().parent.parent / ".env"


def settings():
    return dotenv_values(ENV_PATH)


def required(config, name):
    value = config.get(name)
    if not value:
        raise ValueError(f"请在 test-codex/.env 配置 {name}")
    return value


def llm_client():
    config = settings()
    client = OpenAI(
        base_url=required(config, "OPENAI_BASE_URL"),
        api_key=required(config, "OPENAI_API_KEY"),
        timeout=60.0,
        max_retries=0,
    )
    return client, required(config, "OPENAI_MODEL")


def cli(main):
    try:
        main()
    except (ValueError, RuntimeError) as exc:
        raise SystemExit(str(exc)) from None
    except Exception as exc:
        # Do not print provider response bodies or credential-bearing URLs.
        raise SystemExit(f"调用失败：{type(exc).__name__}，请检查配置、网络与服务状态") from None
