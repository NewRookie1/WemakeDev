from locust import HttpUser, task, between
import json
import uuid
import random

class SwastharaUser(HttpUser):
    # Simulate a user taking 1-5 seconds between actions
    wait_time = between(1, 5)
    
    def on_start(self):
        """Called when a Locust user starts."""
        self.session_id = str(uuid.uuid4())
        # Example coordinates around New Delhi
        self.lat = 28.6139 + random.uniform(-0.1, 0.1)
        self.lng = 77.2090 + random.uniform(-0.1, 0.1)

    @task(3)
    def test_triage_chat(self):
        """Simulate sending a chat message for AI Triage."""
        payload = {
            "session_id": self.session_id,
            "message": "I have a severe headache and neck stiffness.",
            "location": {"lat": self.lat, "lng": self.lng}
        }
        self.client.post("/api/v1/chat/message", json=payload)
        
    @task(5)
    def test_facility_search(self):
        """Simulate searching for nearby facilities after triage."""
        params = {
            "triage_level": random.randint(1, 5),
            "lat": self.lat,
            "lng": self.lng,
            "radius_km": 50.0
        }
        self.client.get("/api/v1/facilities/nearby", params=params)

    @task(2)
    def test_ambulance_search(self):
        """Simulate emergency ambulance availability check."""
        payload = {
            "lat": self.lat,
            "lng": self.lng
        }
        self.client.post("/api/v1/ambulance/availability", json=payload)

# HOW TO RUN IT:
# 1. Install Locust: pip install locust
# 2. Run Locust: locust -f load_test.py --host=http://localhost:8000
# 3. Open http://localhost:8089 in your browser to start the load test and view metrics.
