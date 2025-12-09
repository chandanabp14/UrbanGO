import requests
import time

# Book a test ride
print("Booking a test ride...")
try:
    res = requests.post("http://127.0.0.1:7001/book-ride", json={
        "rider_id": 1,
        "start_location_name": "Test Pickup",
        "destination_location_name": "Test Drop"
    })
    print(f"Response: {res.json()}")
    ride_id = res.json().get("ride_id")
    
    # Wait for orchestrator to assign
    print(f"\nWaiting 6 seconds for orchestrator to assign ride {ride_id}...")
    time.sleep(6)
    
    # Check ride status
    res2 = requests.get(f"http://127.0.0.1:9000/rides/{ride_id}/status")
    print(f"Ride Status: {res2.json()}")
    
except Exception as e:
    print(f"Error: {e}")
