import requests

try:
    response = requests.post("http://127.0.0.1:7001/commute/generate-daily")
    print(f"Status: {response.status_code}")
    print(f"Response: {response.json()}")
except Exception as e:
    print(f"Error: {e}")
