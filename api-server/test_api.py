import httpx
import asyncio

async def test_api():
    base_url = "http://192.168.1.2:18000"
    
    # Test health check
    print("Testing health check...")
    async with httpx.AsyncClient() as client:
        response = await client.get(f"{base_url}/api/health")
        print(f"Status: {response.status_code}")
        print(f"Response: {response.json()}\n")
    
    # Test login
    print("Testing login...")
    async with httpx.AsyncClient() as client:
        response = await client.post(
            f"{base_url}/api/login",
            json={"username": "admin", "password": "admin123"}
        )
        print(f"Status: {response.status_code}")
        data = response.json()
        print(f"Response: {data}\n")
        
        token = data.get("access_token")
        
        # Test profile with token
        print("Testing profile endpoint...")
        response = await client.get(
            f"{base_url}/api/profile",
            headers={"Authorization": f"Bearer {token}"}
        )
        print(f"Status: {response.status_code}")
        print(f"Response: {response.json()}\n")
    
    # Test invalid login
    print("Testing invalid login...")
    async with httpx.AsyncClient() as client:
        response = await client.post(
            f"{base_url}/api/login",
            json={"username": "admin", "password": "wrong"}
        )
        print(f"Status: {response.status_code}")
        print(f"Response: {response.json()}\n")
    
    print("All tests completed!")

if __name__ == "__main__":
    asyncio.run(test_api())
