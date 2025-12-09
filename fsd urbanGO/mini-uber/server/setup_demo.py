import requests
import datetime

# 1. Subscribe Rider 1 with Favorite Driver 3 (Priya Singh)
url_sub = "http://127.0.0.1:7001/commute/subscribe"
now = datetime.datetime.now()
pickup_time = (now + datetime.timedelta(minutes=5)).strftime("%H:%M") # 5 mins from now
return_time = (now + datetime.timedelta(hours=9)).strftime("%H:%M")

payload = {
    "rider_id": 1,
    "pickup_loc": "Indiranagar",
    "drop_loc": "Koramangala",
    "pickup_time": pickup_time,
    "return_time": return_time,
    "favorite_driver_id": 3
}

try:
    print(f"Subscribing Rider 1 with Favorite Driver 3 (Pickup: {pickup_time})...")
    res = requests.post(url_sub, json=payload)
    print(res.json())
except Exception as e:
    print(f"Error subscribing: {e}")

# 2. Generate Daily Rides
url_gen = "http://127.0.0.1:7001/commute/generate-daily"
try:
    print("Generating daily rides...")
    res = requests.post(url_gen)
    print(res.json())
except Exception as e:
    print(f"Error generating: {e}")
