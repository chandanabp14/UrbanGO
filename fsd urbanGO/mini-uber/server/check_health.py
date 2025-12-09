import requests

def check_server(name, url):
    try:
        response = requests.get(url, timeout=2)
        print(f"✅ {name} is UP ({response.status_code})")
    except Exception as e:
        print(f"❌ {name} is DOWN: {e}")

check_server("API Gateway", "http://127.0.0.1:9000/docs")
check_server("Orchestrator", "http://127.0.0.1:7001/docs")
