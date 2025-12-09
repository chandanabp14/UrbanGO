Mini-Uber Ride-Sharing Simulator
This project is a backend simulation of a ride-sharing service like Uber, built using Python, FastAPI, and PostgreSQL. It features a simplified microservices architecture with an asynchronous orchestrator to handle ride matching.

Architecture Overview
The system is composed of two main backend services that run independently:

API Gateway (State Manager) - Port 9000: This server is the single source of truth for the application's state. It handles direct requests to update driver availability and location, and allows clients to check the status of a ride.

Orchestrator Server (The Brain) - Port 7001: This server manages the entire ride lifecycle. It accepts booking requests from riders and then runs a continuous background process to find the oldest pending ride and assign the closest available driver.

Prerequisites
Before you begin, ensure you have the following installed:

Python (version 3.8 or higher)

PostgreSQL: A running PostgreSQL server instance.

pip: Python's package installer.

An API client like Postman (optional, for testing).

Setup and Installation
Follow these steps to get the project running on your local machine.

1. Set up the Environment
Navigate to the project's root directory (mini-uber/) in your terminal.

# Create a virtual environment
python -m venv venv

# Activate the virtual environment
.\venv\Scripts\activate

2. Install Dependencies
Install all the necessary Python packages.

pip install "fastapi[all]" "uvicorn[standard]" sqlalchemy psycopg2-binary requests typer rich

3. Configure the Database
You must have a PostgreSQL server running.

Create the Database: Open psql or your preferred database tool and run the following command:

CREATE DATABASE mini_uber;

Update Connection String: Open the server/database.py file and ensure the DATABASE_URL matches your PostgreSQL username, password, and host. The default is set to:
postgresql://postgres:Abcd*1234@localhost/mini_uber

How to Run the Application
1. Create and Seed the Database Tables
From the server/ directory, run the seeder script. This will create the necessary tables and populate them with 5 sample drivers and 5 sample riders.

# Navigate into the server directory
cd server

# Run the seeder
python seed_data.py

2. Start the Backend Services
Use the provided batch script to launch both servers. This will open two new terminal windows, one for each service.

# From the server/ directory
.\run_services.bat

You should now have the API Gateway running on port 9000 and the Orchestrator running on port 7001.

How to Use the System
Keep the two server terminals running. Open one or more new terminals to simulate drivers and riders.

1. Activate Environment in New Terminals
In each new terminal, navigate to the project root and activate the virtual environment:

cd path\to\mini-uber
.\venv\Scripts\activate

2. Using the Driver Client
Navigate to the client/ directory.

cd client

Make a driver available:

python driver_client.py go-online --driver-id 1

Update a driver's location:

python driver_client.py update-location --driver-id 1 --lat 12.9300 --lon 77.6000

Take a driver offline:

python driver_client.py go-offline --driver-id 1

3. Using the Rider Client
Navigate to the client/ directory.

cd client

Book a new ride:

python rider_client.py book-ride --rider-id 1 --start "Jayanagar" --dest "Indiranagar"

This will poll for status updates until a driver is assigned by the orchestrator.