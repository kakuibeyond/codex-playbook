"""Local static server lifecycle; invoked through dev.sh on macOS/Linux."""
import fcntl
import json
import os
from pathlib import Path
import secrets
import signal
import subprocess
import sys
import time
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.error import URLError
from urllib.request import ProxyHandler, build_opener

ROOT = Path(__file__).resolve().parents[1]
HEALTH = '/__dev_server__/status'
OPENER = build_opener(ProxyHandler({}))


def serve(port, token):
    class Handler(SimpleHTTPRequestHandler):
        def __init__(self, *args, **kwargs):
            super().__init__(*args, directory=str(ROOT / 'src'), **kwargs)

        def do_GET(self):
            if self.path == HEALTH:
                data = json.dumps({'pid': os.getpid(), 'token': token}).encode()
                self.send_response(200)
                self.send_header('Content-Type', 'application/json')
                self.send_header('Content-Length', str(len(data)))
                self.end_headers()
                self.wfile.write(data)
            else:
                super().do_GET()

    with ThreadingHTTPServer(('127.0.0.1', port), Handler) as server:
        server.serve_forever()


def identity(port):
    try:
        with OPENER.open(f'http://127.0.0.1:{port}{HEALTH}', timeout=0.25) as response:
            return json.loads(response.read(4096))
    except (URLError, OSError, ValueError):
        return None


def running(pid):
    try:
        os.kill(pid, 0)
        return True
    except ProcessLookupError:
        return False


def read_state(path):
    if not path.exists():
        return None
    try:
        state = json.loads(path.read_text())
        if type(state.get('pid')) is not int or state['pid'] <= 1 or not isinstance(state.get('token'), str):
            raise ValueError('invalid state')
        return state
    except (ValueError, AttributeError) as error:
        raise RuntimeError(f'状态记录无法确认，请检查 {path}') from error


def stop(port, state_path):
    state = read_state(state_path)
    if not state or not running(state['pid']):
        state_path.unlink(missing_ok=True)
        print('服务未运行')
        return
    if identity(port) != state:
        raise RuntimeError('无法确认进程身份，未停止任何进程，请检查状态记录与端口')
    os.kill(state['pid'], signal.SIGTERM)
    for _ in range(60):
        if identity(port) != state:
            state_path.unlink(missing_ok=True)
            print('已停止')
            return
        time.sleep(0.05)
    raise RuntimeError('服务未能停止，请检查日志与进程')


def start(port, state_path, log_path):
    state = read_state(state_path)
    if state and running(state['pid']):
        if identity(port) == state:
            print(f'已在运行：http://127.0.0.1:{port}/')
            return
        raise RuntimeError('无法确认已有进程身份，未启动新进程，请检查状态记录')
    state_path.unlink(missing_ok=True)
    token = secrets.token_hex(16)
    with log_path.open('ab') as log:
        process = subprocess.Popen(
            [sys.executable, str(Path(__file__).resolve()), '--serve', str(port), token],
            stdin=subprocess.DEVNULL, stdout=log, stderr=log,
            start_new_session=True, close_fds=True,
        )
    expected = {'pid': process.pid, 'token': token}
    try:
        for _ in range(60):
            if process.poll() is not None:
                raise RuntimeError(f'启动失败，检查端口 {port} 是否占用，日志：{log_path}')
            if identity(port) == expected:
                state_path.write_text(json.dumps(expected))
                print(f'已启动：http://127.0.0.1:{port}/')
                print(f'日志：{log_path}')
                return
            time.sleep(0.05)
        raise RuntimeError(f'启动超时，日志：{log_path}')
    except BaseException:
        if process.poll() is None:
            process.terminate()
            process.wait(timeout=5)
        raise


def main():
    # Private server mode has three arguments after the script path.
    if len(sys.argv) == 4 and sys.argv[1] == '--serve':
        serve(int(sys.argv[2]), sys.argv[3])
        return 0
    action = sys.argv[1] if len(sys.argv) == 2 else 'help' if len(sys.argv) == 1 else ''
    if action not in ('start', 'stop', 'restart', 'status'):
        print('用法：bash scripts/dev.sh {start|stop|restart|status}，可用 PORT 指定端口')
        return 0 if action in ('help', '--help', '-h') else 2
    raw_port = os.environ.get('PORT', '8764')
    if len(raw_port) > 5 or not raw_port.isascii() or not raw_port.isdigit() or not 1 <= int(raw_port) <= 65535:
        print('PORT 必须为 1 到 65535 的整数', file=sys.stderr)
        return 2
    port = int(raw_port)
    runtime = ROOT / 'artifacts' / 'runtime' / str(port)
    runtime.mkdir(parents=True, exist_ok=True)
    with (runtime / 'control.lock').open('a') as lock:
        try:
            fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        except BlockingIOError as error:
            raise RuntimeError('其他启动或停止操作正在进行，请稍后重试') from error
        state_path = runtime / 'server.json'
        if action == 'status':
            state = read_state(state_path)
            if state and identity(port) == state:
                print(f'运行中：http://127.0.0.1:{port}/，PID {state["pid"]}')
                return 0
            print('服务未运行或身份无法确认')
            return 3
        if action in ('stop', 'restart'):
            stop(port, state_path)
        if action in ('start', 'restart'):
            start(port, state_path, runtime / 'server.log')
    return 0


if __name__ == '__main__':
    try:
        sys.exit(main())
    except (RuntimeError, OSError) as error:
        print(str(error), file=sys.stderr)
        sys.exit(1)
