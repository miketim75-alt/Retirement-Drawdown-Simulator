from __future__ import annotations

import argparse
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, _format: str, *args: object) -> None:
        pass


def main() -> None:
    parser = argparse.ArgumentParser(description="Serve the retirement simulator locally")
    parser.add_argument("--port", type=int, default=5500)
    args = parser.parse_args()
    root = Path(__file__).resolve().parent
    handler = lambda *handler_args, **kwargs: QuietHandler(  # noqa: E731
        *handler_args,
        directory=str(root),
        **kwargs,
    )
    ThreadingHTTPServer(("127.0.0.1", args.port), handler).serve_forever()


if __name__ == "__main__":
    main()
