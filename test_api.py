import requests
import json

# Test the Flask API
def test_api():
    url = "http://localhost:5000/api/analyze"
    data = {
        "text": "This agreement terminates on December 31, 2024. Payment is due within 30 days. Confidential information must be protected."
    }
    
    try:
        response = requests.post(url, json=data)
        print("API Response:")
        print(json.dumps(response.json(), indent=2))
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    test_api()