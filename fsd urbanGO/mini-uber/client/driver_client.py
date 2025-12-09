import requests
import typer
from rich.console import Console

cli = typer.Typer()
console = Console()
API_GATEWAY_URL = "http://127.0.0.1:9000"

@cli.command()
def go_online(
    driver_id: int = typer.Option(..., "--driver-id", "-d", help="The unique ID of the driver.")
):
    """(Driver) Sets a driver's status to 'Available' (online)."""
    try:
        # This endpoint expects a PUT request
        response = requests.put(
            f"{API_GATEWAY_URL}/drivers/{driver_id}/status", 
            json={"is_available": True}
        )
        response.raise_for_status()
        console.print(f"✅ {response.json()['message']}", style="bold green")
    except requests.exceptions.RequestException as e:
        console.print(f"❌ Error: Could not set status to online. Is the API Gateway running? Details: {e}", style="bold red")

@cli.command()
def go_offline(
    driver_id: int = typer.Option(..., "--driver-id", "-d", help="The unique ID of the driver.")
):
    """(Driver) Sets a driver's status to 'Unavailable' (offline)."""
    try:
        # This endpoint also expects a PUT request
        response = requests.put(
            f"{API_GATEWAY_URL}/drivers/{driver_id}/status", 
            json={"is_available": False}
        )
        response.raise_for_status()
        console.print(f"✅ {response.json()['message']}", style="bold red")
    except requests.exceptions.RequestException as e:
        console.print(f"❌ Error: Could not set status to offline. Details: {e}", style="bold red")

@cli.command()
def update_location(
    driver_id: int = typer.Option(..., "--driver-id", "-d", help="The unique ID of the driver."),
    lat: float = typer.Option(..., "--lat", help="The new latitude."),
    lon: float = typer.Option(..., "--lon", help="The new longitude.")
):
    """(Driver) Updates a driver's current GPS location."""
    try:
        # This endpoint expects a POST request
        response = requests.post(
            f"{API_GATEWAY_URL}/drivers/{driver_id}/location", 
            json={"latitude": lat, "longitude": lon}
        )
        response.raise_for_status()
        console.print(f"✅ {response.json()['message']}", style="bold green")
    except requests.exceptions.RequestException as e:
        console.print(f"❌ Error: Could not update location. Details: {e}", style="bold red")

if __name__ == "__main__":
    cli()

