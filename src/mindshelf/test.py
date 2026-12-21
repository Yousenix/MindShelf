import requests
from requests.exceptions import InvalidSchema

# NOTE: for late, replace advance testing via pytest with this simple testing

print("Welcome to testing of Mindshelf\n")

print("1. test '/add' route:")

try:
    res = requests.post(
        "http://127.0.0.1:7800/add",
        json={"title": "a test", "text": "i'm a test, you're a test, we're a test"},
    )
except InvalidSchema as e:
    raise IndexError("are you sure uvicorn is running? (run main.py)") from e

if res.status_code == 200:
    print("succes!!")
else:
    print("ERROR!! ", res.status_code)

print("2. test '/get' route:")

res1 = requests.get("http://127.0.0.1:7800/get/1")

if res1.status_code == 200:
    print("succes!!")

    print(res1.json())
elif res1.status_code == 404:
    print("not found!!")
else:
    print("ERROR!! ", res1.status_code)

print("3. test '/list' route:")

res2 = requests.get("http://127.0.0.1:7800/list")

if res2.status_code == 200:
    print("succes!!")

    print(res2.json())
else:
    print("ERROR!! ", res2.status_code)

print("4. test '/delete' route:")

res = requests.patch("http://127.0.0.1:7800/delete/1")

if res.status_code == 200:
    print("succes!!")
elif res.status_code == 404:
    print("not found!!")
else:
    print("ERROR!! ", res.status_code)

print("end of testing :)")
