from app import app

def test_homepage_renders_alarm_app():
    client = app.test_client()
    response = client.get("/")
    assert response.status_code == 200
    assert "智慧防回籠覺鬧鐘系統" in response.get_data(as_text=True)

def test_health_endpoint():
    response = app.test_client().get("/health")
    assert response.status_code == 200
    assert response.get_json()["status"] == "ok"

def test_info_endpoint_discloses_browser_storage_and_limitations():
    data = app.test_client().get("/api/info").get_json()
    assert data["version"] == "3.0.0"
    assert data["storage"] == "browser-local"
    assert data["alarmBackgroundGuarantee"] is False
