import requests
import datetime

# Clear old data first
print("Setting up fresh demo scenario...")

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
    print(f"\n✅ Subscribing Rider 1 with Favorite Driver #3")
    print(f"   Pickup Time: {pickup_time} (5 mins from now)")
    res = requests.post(url_sub, json=payload)
    print(f"   {res.json()['message']}")
except Exception as e:
    print(f"❌ Error subscribing: {e}")

# 2. Generate Daily Rides
url_gen = "http://127.0.0.1:7001/commute/generate-daily"
try:
    print(f"\n✅ Generating daily rides...")
    res = requests.post(url_gen)
    print(f"   {res.json()['message']}")
except Exception as e:
    print(f"❌ Error generating: {e}")

print("\n" + "="*60)
print("DEMO READY!")
print("="*60)
print("\n📋 What to do next:")
print("1. Go to /driver")
print("2. Select 'Priya Singh (#3)' from dropdown")
print("3. Click 'Go Online'")
print("4. You should see the PRIORITY commute ride!")
print("\n5. Try selecting other drivers (#1, #2, #4, #5)")
print("6. They should NOT see this ride (it's reserved for Driver #3)")
print("="*60)
