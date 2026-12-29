# https://just.systems

set shell := ["sh", "-cu"]

set windows-shell := ["powershell.exe", "-NoLog", "-Command"]

[private]
default:
    just --list

[doc("format of all python files in `src/mindshelf` via `black`")]
[working-directory("src/mindshelf")]
fmt:
    python -m black .

[doc("run a python file via `uv` in `src/mindshelf`")]
runf PATH:
    uv run src/mindshelf/{{ PATH }}.py
