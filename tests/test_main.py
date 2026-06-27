def test_read_root(client):
    """
    Test that the root entrypoint of our API responds successfully
    and contains correct startup information.
    """
    response = client.get("/")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "online"
    assert "app_name" in data
    assert "mentor_tip" in data
