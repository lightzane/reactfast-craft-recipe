FROM python:3.14 AS base

WORKDIR /code

COPY ./requirements.txt ./

RUN pip install --no-cache-dir --upgrade -r requirements.txt

COPY ./app ./app

COPY ./entrypoint.sh ./
# CMD below runs this file directly as a program, not via `sh file`, so it
# must be executable. COPY preserves whatever permission bits the file had
# on the host at build time — if it wasn't executable there, it won't be
# here either — so this is set explicitly rather than relied upon.
RUN chmod +x ./entrypoint.sh

CMD ["./entrypoint.sh"]

# ===== Building an image and running it manually =====
# docker build -t test-craft-server .
# docker run --rm -it -p 8000:80 test-craft-server
# access via port 8000
# ctrl + c
# docker image rm test-craft-server
# docker builder prune (optional)