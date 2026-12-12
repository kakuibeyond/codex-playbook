"""Model chooses a function; Python executes it and appends a tool message."""
import argparse
import json
import math
from common import cli, llm_client

TOOLS = [{
    "type": "function",
    "function": {
        "name": "sort_records",
        "description": "按 score 降序返回 ID；null 置后，0 有效，同分和多个 null 保持输入顺序；最多 100 条记录，id 必须唯一",
        "strict": True,
        "parameters": {
            "type": "object",
            "properties": {"records": {"type": "array", "items": {
                "type": "object",
                "properties": {"id": {"type": "string"}, "score": {"type": ["number", "null"]}},
                "required": ["id", "score"], "additionalProperties": False,
            }}},
            "required": ["records"], "additionalProperties": False,
        },
    },
}]
DEFAULT_TASK = '按约定排序，只返回 ID 列表：A=2、B=null、C=0、D=2、E=-1、F=null'
SYSTEM = "需要排序时调用 sort_records 工具，收到结果后按用户要求回复；不要把工具调用本身当作完成"


def execute_tool(name, arguments):
    if name != "sort_records":
        return {"error": "未知工具"}
    try:
        args = json.loads(arguments)
        if not isinstance(args, dict) or set(args) != {"records"}:
            raise ValueError
        records = args["records"]
        if not isinstance(records, list) or len(records) > 100:
            raise ValueError
        ids = set()
        for row in records:
            if not isinstance(row, dict) or set(row) != {"id", "score"}:
                raise ValueError
            if not isinstance(row["id"], str) or row["id"] in ids:
                raise ValueError
            ids.add(row["id"])
            score = row["score"]
            if score is not None and (type(score) not in (int, float) or not math.isfinite(score)):
                raise ValueError
        ordered = sorted(records, key=lambda r: (r["score"] is None, -r["score"] if r["score"] is not None else 0))
        return {"ids": [row["id"] for row in ordered]}
    except (ValueError, TypeError, OverflowError):
        return {"error": "参数需要 records 数组（最多 100 条），id 唯一，score 为有限数字或 null"}


def run_agent(client, model, messages, max_turns=4):
    history = messages
    messages = list(messages)
    for turn in range(1, max_turns + 1):
        print(f"第 {turn} 轮请求：messages roles = {[m['role'] for m in messages]}", flush=True)
        response = client.chat.completions.create(
            model=model, messages=messages, tools=TOOLS, tool_choice="auto",
        )
        choice = response.choices[0]
        message = choice.message
        print(f"第 {turn} 轮：finish_reason={choice.finish_reason}")
        if choice.finish_reason not in ("stop", "tool_calls"):
            raise RuntimeError(f"回复未完成：{choice.finish_reason}")
        # Keep the assistant tool-call message before the matching tool results.
        messages.append(message.model_dump(exclude_none=True))
        if not message.tool_calls:
            if choice.finish_reason != "stop" or not message.content:
                raise RuntimeError("模型没有返回完整文本或有效工具调用")
            print("assistant =", message.content)
            history[:] = messages
            return message.content
        for call in message.tool_calls:
            result = execute_tool(call.function.name, call.function.arguments)
            print("tool_call =", call.function.name, call.function.arguments)
            print("tool_result =", json.dumps(result, ensure_ascii=False))
            messages.append({
                "role": "tool", "tool_call_id": call.id,
                "content": json.dumps(result, ensure_ascii=False),
            })
        print("messages roles =", [m["role"] for m in messages])
    raise RuntimeError("达到最大轮次，尚未得到最终回复")


def interactive_chat(client, model):
    history = [{"role": "system", "content": SYSTEM}]
    print("交互模式：输入问题后回车；/reset 清空历史，/exit 退出")
    print("排序示例：A=2、B=null、C=0，按分数降序，只返回 ID 列表")
    while True:
        try:
            task = input("\n用户 > ").strip()
            if not task:
                continue
            if task == "/exit":
                print("已退出")
                return
            if task == "/reset":
                history = [{"role": "system", "content": SYSTEM}]
                print("历史已清空")
                continue
            candidate = history + [{"role": "user", "content": task}]
            try:
                run_agent(client, model, candidate)
            except Exception as exc:
                print(f"本次未完成：{type(exc).__name__}；保留此前成功对话，可重试或 /reset")
            else:
                history = candidate
        except (EOFError, KeyboardInterrupt):
            print("\n已退出")
            return


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--task", help="单次运行；省略时进入交互模式")
    args = parser.parse_args()
    client, model = llm_client()
    with client:
        if args.task is None:
            interactive_chat(client, model)
        else:
            run_agent(client, model, [{"role": "system", "content": SYSTEM}, {"role": "user", "content": args.task}])


if __name__ == "__main__":
    cli(main)
