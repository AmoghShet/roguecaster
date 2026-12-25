#!/usr/bin/env python3
# film-server.py <port> <out dir>  -- run from the project's root. Serves it as
# `python3 -m http.server` does, on this machine only, and keeps whatever a page posts to
# /put/<path> under <out dir>: dev/runs/boss.js with &sound=1 posts a film's pictures and
# sound there (dev/look/films.sh).
import http.server
import os
import sys

port, out = int(sys.argv[1]), os.path.abspath(sys.argv[2])


class Handler(http.server.SimpleHTTPRequestHandler):
    def do_POST(self):
        target = os.path.abspath(os.path.join(out, self.path[len("/put/"):]))
        if not self.path.startswith("/put/") or not target.startswith(out + os.sep):
            self.send_error(400)
            return
        os.makedirs(os.path.dirname(target), exist_ok=True)
        with open(target, "wb") as kept:
            kept.write(self.rfile.read(int(self.headers["Content-Length"])))
        self.send_response(204)
        self.end_headers()

    def log_message(self, *args):
        pass


http.server.ThreadingHTTPServer(("127.0.0.1", port), Handler).serve_forever()
