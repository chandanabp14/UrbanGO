import requests
import typer
import time
from rich.console import Console
from rich.live import Live
from rich.spinner import Spinner

cli = typer.Typer(no_args_is_help=True) # Added for better help messages
console = Console()
ORCHESTRATOR_URL = "http://127.0.0.1:7001"
API_GATEWAY_URL = "http://127.0.0.1:9000"

@cli.command()
def book_ride(
    rider_id: int = typer.Option(..., "--rider-id", "-r", help="Your unique rider ID."),
    start: str = typer.Option(..., "--start", "-s", help="Your starting location."),
    dest: str = typer.Option(..., "--dest", "-d", help="Your destination.")
):
    """(Rider) Books a new ride and waits for a driver to be assigned."""
    try:
        # Step 1: Send the booking request to the Orchestrator
        payload = {
            "rider_id": rider_id, 
            "start_location_name": start, 
            "destination_location_name": dest
        }
        response = requests.post(f"{ORCHESTRATOR_URL}/book-ride", json=payload)
        response.raise_for_status()
        
        ride_id = response.json()['ride_id']
        console.print(f"✅ Ride requested! Your Ride ID is: [bold magenta]{ride_id}[/bold magenta].")
        console.print("Waiting for the orchestrator to assign a driver...")

        # Step 2: Poll the API Gateway for status updates
        spinner = Spinner("dots", " Searching for a nearby driver...")
        with Live(spinner, refresh_per_second=10, transient=True) as live:
            while True:
                time.sleep(5) # Wait for 5 seconds between checks
                status_response = requests.get(f"{API_GATEWAY_URL}/rides/{ride_id}/status")
                
                if status_response.status_code == 200:
                    ride_data = status_response.json()
                    if ride_data.get("status") == "assigned":
                        driver_name = ride_data.get("driver", {}).get("name", "Unknown")
                        live.stop() # Stop the spinner
                        console.print(f"\n🎉 [bold green]Ride Assigned! Driver {driver_name} is on the way.[/bold green]")
                        break # Exit the loop
                        
    except requests.exceptions.RequestException as e:
        console.print(f"❌ Error: Could not book ride. Are the servers running? Details: {e}", style="bold red")

@cli.command()
def check_status(
    ride_id: int = typer.Option(..., "--ride-id", "-r", help="The ID of the ride to check.")
):
    """(Rider) Checks the current status of a previously booked ride."""
    try:
        console.print(f"Checking status for Ride ID: [bold magenta]{ride_id}[/bold magenta]...")
        response = requests.get(f"{API_GATEWAY_URL}/rides/{ride_id}/status")
        response.raise_for_status()
        
        ride_data = response.json()
        status = ride_data.get('status', 'Unknown').capitalize()
        
        if status == "Assigned":
            driver_name = ride_data.get("driver", {}).get("name", "Unknown")
            console.print(f"Status: [bold green]{status}[/bold green] - Driver {driver_name} is assigned.")
        else:
            console.print(f"Status: [bold yellow]{status}[/bold yellow]")
            
    except requests.exceptions.RequestException as e:
        console.print(f"❌ Error: Could not check status. Details: {e}", style="bold red")


if __name__ == "__main__":
    cli()

