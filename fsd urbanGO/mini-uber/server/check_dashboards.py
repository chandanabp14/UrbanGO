import requests

# Check what Driver #2 sees
print("Checking Driver #2's dashboard...")
try:
    res = requests.get("http://127.0.0.1:9000/drivers/2/rides")
    data = res.json()
    print(f"\nDriver #2 Rides: {data.get('rides', [])}")
    print(f"Reservation Status: {data.get('reservation_status')}")
    
    print("\n\nChecking Driver #1's dashboard...")
    res2 = requests.get("http://127.0.0.1:9000/drivers/1/rides")
    data2 = res2.json()
    print(f"Driver #1 Rides: {data2.get('rides', [])}")
    
except Exception as e:
    print(f"Error: {e}")
