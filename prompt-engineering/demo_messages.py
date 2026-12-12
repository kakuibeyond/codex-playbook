"""A minimal Chat Completions request with instruction and history messages."""
import json
from common import cli, llm_client


def main():
    client, model = llm_client()
    messages = [
        {"role": "system", "content": "使用中文回答"},
        {"role": "developer", "content": "只回答问题，不补充无关内容"},
        {"role": "user", "content": "约定：score 降序，null 置后，0 有效，同分保持输入顺序"},
        {"role": "assistant", "content": "已记录排序规则"},
        {"role": "user", "content": "输入 A=null、B=0、C=-1，仅返回排序后的 ID 列表"},
    ]
    print("messages =", json.dumps(messages, ensure_ascii=False, indent=2))
    with client:
        response = client.chat.completions.create(model=model, messages=messages)
    choice = response.choices[0]
    if choice.finish_reason != "stop" or not choice.message.content:
        raise RuntimeError(f"未得到完整文本回复：{choice.finish_reason}")
    print("finish_reason =", choice.finish_reason)
    print("assistant =", choice.message.content)


if __name__ == "__main__":
    cli(main)
