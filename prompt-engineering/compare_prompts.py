"""Compare equivalent prompt layouts against fixed, independent expectations."""
import argparse
import json
from pathlib import Path
from time import perf_counter
from common import cli, llm_client

CASES = [
    ("mixed", [("A", 2), ("B", None), ("C", 0), ("D", 2), ("E", -1), ("F", None)], ["A", "D", "C", "E", "B", "F"]),
    ("ties", [("G", None), ("H", -2), ("I", -2), ("J", 0)], ["J", "H", "I", "G"]),
    ("nulls", [("K", None), ("L", None)], ["K", "L"]),
    ("empty", [], []),
]


def is_correct(text, expected):
    try:
        return json.loads(text) == expected
    except (ValueError, TypeError):
        return False


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--repeats", type=int, default=1)
    args = parser.parse_args()
    if not 1 <= args.repeats <= 10:
        raise ValueError("repeats 应为 1 到 10")
    root = Path(__file__).resolve().parent / "prompts"
    prompts = {version: (root / f"{version}.txt").read_text() for version in ("v1", "v2")}
    totals = {v: {"passed": 0, "seconds": 0.0, "tokens": 0, "usage_complete": True} for v in prompts}
    client, model = llm_client()
    print(f"model={model}; repeats={args.repeats}; cases={len(CASES)}")
    with client:
        for repeat in range(args.repeats):
            # Alternate order across repetitions to reduce order effects.
            versions = list(prompts) if repeat % 2 == 0 else list(reversed(prompts))
            for name, pairs, expected in CASES:
                for version in versions:
                    records = [{"id": key, "score": value} for key, value in pairs]
                    start = perf_counter()
                    response = client.chat.completions.create(model=model, messages=[
                        {"role": "system", "content": prompts[version]},
                        {"role": "user", "content": json.dumps(records, ensure_ascii=False)},
                    ])
                    elapsed = perf_counter() - start
                    choice = response.choices[0]
                    passed = choice.finish_reason == "stop" and is_correct(choice.message.content, expected)
                    totals[version]["passed"] += int(passed)
                    totals[version]["seconds"] += elapsed
                    if response.usage and response.usage.total_tokens is not None:
                        totals[version]["tokens"] += response.usage.total_tokens
                    else:
                        totals[version]["usage_complete"] = False
                    print(f"{version} {name}: {'PASS' if passed else 'FAIL'} | {choice.message.content}", flush=True)
    for version, result in totals.items():
        tokens = result["tokens"] if result["usage_complete"] else "未完整提供"
        print(f"{version}: {result['passed']}/{len(CASES)*args.repeats}, seconds={result['seconds']:.2f}, tokens={tokens}")
    print("小样本结果只描述本次运行；耗时含网络与服务排队，token 用量不等于费用")


if __name__ == "__main__":
    cli(main)
