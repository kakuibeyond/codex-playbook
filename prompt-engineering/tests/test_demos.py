import json
import httpx
import pytest
from openai import OpenAI
from demo_tools import execute_tool, run_agent


def test_sort_tool_preserves_zero_ties_nulls_and_input():
    rows = [{"id": k, "score": v} for k, v in [("A",2),("B",None),("C",0),("D",2),("E",-1)]]
    before = json.dumps(rows)
    result = execute_tool("sort_records", json.dumps({"records": rows}))
    assert result == {"ids": ["A", "D", "C", "E", "B"]}
    assert json.dumps(rows) == before


@pytest.mark.parametrize("arguments", ['{}', '{', '{"records": [{"id":"A","score":true}]}', '{"records":[{"id":"A","score":"2"}]}'])
def test_bad_tool_arguments_return_error(arguments):
    assert "error" in execute_tool("sort_records", arguments)


def test_unknown_tool_never_executes():
    assert "error" in execute_tool("delete_files", '{}')


def test_loop_returns_tool_results_before_final_answer():
    requests = []
    def respond(request):
        body = json.loads(request.content)
        requests.append(body)
        if len(requests) == 1:
            message = {"role":"assistant", "content":None, "tool_calls":[
                {"id":"call_1", "type":"function", "function":{"name":"sort_records", "arguments":'{"records":[{"id":"A","score":0},{"id":"B","score":null}]}'}}
            ]}
            reason = "tool_calls"
        else:
            message = {"role":"assistant", "content":'["A","B"]'}
            reason = "stop"
        return httpx.Response(200, json={"id":"test", "object":"chat.completion", "created":0, "model":"test", "choices":[{"index":0,"finish_reason":reason,"message":message}]})
    with OpenAI(api_key="test-only", base_url="http://test.local/v1", http_client=httpx.Client(transport=httpx.MockTransport(respond))) as client:
        final = run_agent(client, "test", [{"role":"user", "content":"排序"}], max_turns=3)
    assert final == '["A","B"]'
    messages = requests[1]["messages"]
    assert messages[-2]["tool_calls"][0]["id"] == messages[-1]["tool_call_id"] == "call_1"
    assert json.loads(messages[-1]["content"]) == {"ids":["A","B"]}


def test_loop_budget_is_enforced():
    def respond(request):
        return httpx.Response(200, json={"id":"test", "object":"chat.completion", "created":0,"model":"test", "choices":[{"index":0,"finish_reason":"tool_calls", "message":{"role":"assistant", "content":None,"tool_calls":[{"id":"call", "type":"function", "function":{"name":"sort_records","arguments":'{"records":[]}'}}]}}]})
    with OpenAI(api_key="test-only", http_client=httpx.Client(transport=httpx.MockTransport(respond))) as client:
        with pytest.raises(RuntimeError, match="轮次"):
            run_agent(client, "test", [{"role":"user","content":"排序"}], max_turns=2)


def test_evaluation_rejects_explanation_wrong_order_and_missing_ids():
    from compare_prompts import is_correct
    expected = ["A", "B"]
    assert is_correct('["A", "B"]', expected)
    assert not is_correct('答案是 ["A", "B"]', expected)
    assert not is_correct('["B", "A"]', expected)
    assert not is_correct('["A"]', expected)


def test_interactive_history_and_reset(monkeypatch):
    from demo_tools import interactive_chat
    inputs = iter(["你好", "继续", "/reset", "新问题", "/exit"])
    monkeypatch.setattr("builtins.input", lambda _: next(inputs))
    seen = []
    def respond(request):
        seen.append(json.loads(request.content)["messages"])
        return httpx.Response(200, json={"id":"test", "object":"chat.completion", "created":0,"model":"test", "choices":[{"index":0,"finish_reason":"stop", "message":{"role":"assistant","content":"回答"}}]})
    with OpenAI(api_key="test-only", http_client=httpx.Client(transport=httpx.MockTransport(respond))) as client:
        interactive_chat(client, "test")
    assert [m["role"] for m in seen[1]] == ["system", "user", "assistant", "user"]
    assert [m["role"] for m in seen[2]] == ["system", "user"]
    assert seen[2][-1]["content"] == "新问题"


def test_interactive_failure_does_not_pollute_history(monkeypatch):
    from demo_tools import interactive_chat
    inputs = iter(["失败请求", "重试", "/exit"])
    monkeypatch.setattr("builtins.input", lambda _: next(inputs))
    seen = []
    def respond(request):
        seen.append(json.loads(request.content)["messages"])
        if len(seen) == 1:
            return httpx.Response(500, json={"error":{"message":"simulated"}})
        return httpx.Response(200, json={"id":"test", "object":"chat.completion", "created":0,"model":"test", "choices":[{"index":0,"finish_reason":"stop", "message":{"role":"assistant","content":"回答"}}]})
    with OpenAI(api_key="test-only", max_retries=0, http_client=httpx.Client(transport=httpx.MockTransport(respond))) as client:
        interactive_chat(client, "test")
    assert len(seen[1]) == 2
    assert seen[1][-1]["content"] == "重试"


def test_interactive_blank_and_eof_make_no_requests(monkeypatch):
    from demo_tools import interactive_chat
    inputs = iter(["  "])
    def read(_):
        try:
            return next(inputs)
        except StopIteration:
            raise EOFError
    monkeypatch.setattr("builtins.input", read)
    def unexpected(request):
        pytest.fail("blank input must not call model")
    with OpenAI(api_key="test-only", http_client=httpx.Client(transport=httpx.MockTransport(unexpected))) as client:
        interactive_chat(client, "test")
