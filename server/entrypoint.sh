#!/bin/sh
# Runs the FastAPI server. `exec` replaces this shell process with the
# server itself, instead of running it as a child process — that makes
# the server PID 1, so it receives Docker's shutdown signal (SIGTERM)
# directly. Without exec, the shell sits in between and doesn't forward
# it, so the container would hang until Docker gives up and force-kills it.
#
# Reference: https://fastapi.tiangolo.com/advanced/behind-a-proxy/?h=behind+a+proxy#proxy-with-a-stripped-path-prefix
#
# ROOT_PATH defaults to empty (standalone use — no proxy prefix). compose.yaml
# sets it to /api, since there FastAPI runs behind nginx's reverse proxy,
# which strips /api before forwarding — FastAPI needs to know about that
# stripped prefix to generate correct /docs and /redoc links (see
# nginx.conf's comments on the /api location block for the full story).
exec fastapi run app/main.py --port 80 --root-path "${ROOT_PATH:-}" 

# The :- syntax: that's POSIX shell parameter expansion. 
# ${VAR:-default} means "use VAR's value if it's set and non-empty; 
# otherwise use default." 
# In ${ROOT_PATH:-}, everything after :- is empty, 
# so the default is just an empty string 
# — plain English: "use ROOT_PATH if it's set, otherwise blank."