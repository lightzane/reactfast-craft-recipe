FROM python:3.14 AS base

WORKDIR /code

COPY ./requirements.txt ./

RUN pip install --no-cache-dir --upgrade -r requirements.txt

COPY ./app ./app

CMD ["fastapi", "run", "app/main.py", "--port", "80"]

# docker build -t test-craft-server .
# docker run --rm -it -p 8000:80 test-craft-server
# access via port 8000
# ctrl + c
# docker image rm test-craft-server
# docker builder prune (optional)