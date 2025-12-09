import requests
import json

url = "http://127.0.0.1:7001/book-ride"
payload = {
    "rider_id": 1,
    "start_location_name": "Test Start",
    "destination_location_name": "Test Dest"
}
headers = {
    "Content-Type": "application/json"
}

try:
    response = requests.post(url, json=payload, headers=headers)
    print(f"Status Code: {response.status_code}")
    print(f"Response: {response.text}")
except Exception as e:
    print(f"Error: {e}")
