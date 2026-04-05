/**
 * Smart Campus Connect — ESP32 Parking Sensor
 * Sensors: HC-SR04 Ultrasonic + IR Obstacle
 * Protocol: HTTP POST to backend every 5 seconds
 *
 * Wiring:
 *   HC-SR04 TRIG → GPIO 5
 *   HC-SR04 ECHO → GPIO 18 (via voltage divider: 1kΩ + 2kΩ to GND)
 *   IR OUT       → GPIO 4
 */

#include <WiFi.h>
#include <HTTPClient.h>
#include <ArduinoJson.h>

// ─── CONFIG ──────────────────────────────────────────────────────────────────
const char* WIFI_SSID     = "Jashanveer’s iPhone";       // ← replace with your WiFi name
const char* WIFI_PASSWORD = "12345678";   // ← replace with your WiFi password

// Your PC's IP is 192.168.1.3 (from ipconfig → Wireless LAN adapter Wi-Fi)
const char* BACKEND_URL   = "http://172.20.10.3:5000/api/iot/parking";
const char* API_KEY = "dev-iot-key";   // shared secret

// Parking slot identity
const char* ZONE_ID       = "TPA_PARKING";
const int   SLOT_ID       = 1;

// ─── PIN DEFINITIONS ─────────────────────────────────────────────────────────
#define TRIG_PIN   5
#define ECHO_PIN   18
#define IR_PIN     4
#define LED_PIN    2   // onboard LED for status

// ─── THRESHOLDS ──────────────────────────────────────────────────────────────
#define OCCUPIED_DISTANCE_CM  25   // < 25cm = slot occupied (HC-SR04 only)
#define SEND_INTERVAL_MS      5000 // send data every 5 seconds

// ─── GLOBALS ─────────────────────────────────────────────────────────────────
unsigned long lastSendTime = 0;
int failCount = 0;

// ─── FUNCTION PROTOTYPES ─────────────────────────────────────────────────────
// Required in C++: declare functions before they are called in loop()/setup().
void  connectWiFi();
float readUltrasonic();
bool  readIR();
bool  determineOccupancy(float distance, bool irDetected);
bool  sendData(float distance, bool irDetected, bool isOccupied);
void  blinkLED(int times);

// ─── SETUP ───────────────────────────────────────────────────────────────────
void setup() {
  Serial.begin(115200);
  delay(500);

  pinMode(TRIG_PIN, OUTPUT);
  pinMode(ECHO_PIN, INPUT);
  pinMode(IR_PIN, INPUT);
  pinMode(LED_PIN, OUTPUT);

  Serial.println("\n[BOOT] Smart Campus Connect - Parking Sensor");
  connectWiFi();
}

// ─── MAIN LOOP ───────────────────────────────────────────────────────────────
void loop() {
  // Reconnect if WiFi dropped
  if (WiFi.status() != WL_CONNECTED) {
    Serial.println("[WARN] WiFi disconnected. Reconnecting...");
    connectWiFi();
  }

  unsigned long now = millis();
  if (now - lastSendTime >= SEND_INTERVAL_MS) {
    lastSendTime = now;

    float distance = readUltrasonic();
    bool irDetected = readIR();
    bool isOccupied = determineOccupancy(distance, irDetected);

    Serial.printf("[SENSOR] Distance: %.1f cm | IR: %s | Occupied: %s\n",
      distance,
      irDetected  ? "YES" : "NO",
      isOccupied  ? "YES → SLOT TAKEN" : "NO  → SLOT FREE");

    bool sent = sendData(distance, irDetected, isOccupied);
    if (sent) {
      failCount = 0;
      blinkLED(1);
    } else {
      failCount++;
      Serial.printf("[WARN] Send failed (%d consecutive). Will retry next cycle.\n", failCount);
      // No restart — keep trying. Restart only if WiFi itself drops (handled above).
    }
  }
}

// ─── WIFI ────────────────────────────────────────────────────────────────────
void connectWiFi() {
  Serial.printf("[WiFi] Connecting to %s", WIFI_SSID);
  WiFi.mode(WIFI_STA);
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);

  int attempts = 0;
  while (WiFi.status() != WL_CONNECTED && attempts < 30) {
    delay(500);
    Serial.print(".");
    attempts++;
  }

  if (WiFi.status() == WL_CONNECTED) {
    Serial.printf("\n[WiFi] Connected! IP: %s\n", WiFi.localIP().toString().c_str());
    blinkLED(3);
  } else {
    Serial.println("\n[WiFi] FAILED. Restarting...");
    delay(3000);
    ESP.restart();
  }
}

// ─── SENSOR READS ────────────────────────────────────────────────────────────
float readUltrasonic() {
  // Clear trigger
  digitalWrite(TRIG_PIN, LOW);
  delayMicroseconds(2);

  // Send 10µs pulse
  digitalWrite(TRIG_PIN, HIGH);
  delayMicroseconds(10);
  digitalWrite(TRIG_PIN, LOW);

  // Measure echo duration (timeout = 30ms)
  long duration = pulseIn(ECHO_PIN, HIGH, 30000);

  if (duration == 0) {
    return 999.0; // timeout = no object / out of range
  }

  float distance = (duration * 0.0343) / 2.0;
  return distance;
}

bool readIR() {
  // IR sensor: LOW = obstacle detected (active LOW)
  return digitalRead(IR_PIN) == LOW;
}

// Occupancy logic — ultrasonic ONLY.
// IR sensor removed from decision: causes persistent false positives in
// real-world environments due to ambient IR light and surface reflections.
// distance == 999 means ultrasonic timed out → no object → FREE.
bool determineOccupancy(float distance, bool /*irDetected*/) {
  if (distance >= 999.0 || distance <= 0) {
    Serial.println("[LOGIC] No object detected (timeout) → FREE");
    return false;
  }
  bool occupied = (distance < OCCUPIED_DISTANCE_CM);
  Serial.printf("[LOGIC] Distance: %.1f cm → %s\n",
    distance, occupied ? "OCCUPIED" : "FREE");
  return occupied;
}

// ─── HTTP POST ───────────────────────────────────────────────────────────────
// Uses explicit WiFiClient — required for reliable POST over hotspot/LAN.
// http.begin(url) alone causes error -1 on many ESP32 board versions.
bool sendData(float distance, bool irDetected, bool isOccupied) {
  WiFiClient wifiClient;
  HTTPClient http;

  // begin() with WiFiClient is the correct API for plain HTTP on ESP32
  bool started = http.begin(wifiClient, BACKEND_URL);
  if (!started) {
    Serial.println("[HTTP] http.begin() failed — check URL format");
    return false;
  }

  http.addHeader("Content-Type", "application/json");
  http.addHeader("X-API-Key", API_KEY);
  http.setConnectTimeout(5000);  // TCP connect timeout (ms)
  http.setTimeout(8000);         // response timeout (ms)

  // Build JSON payload
  StaticJsonDocument<256> doc;
  doc["zoneId"]      = ZONE_ID;
  doc["slotId"]      = SLOT_ID;
  doc["occupied"]    = isOccupied;
  doc["distanceCm"]  = distance;
  doc["irTriggered"] = irDetected;
  doc["timestamp"]   = millis();

  String payload;
  serializeJson(doc, payload);

  Serial.printf("[HTTP] POST → %s\n", BACKEND_URL);
  Serial.printf("[HTTP] Body: %s\n", payload.c_str());

  int httpCode = http.POST(payload);
  String response = (httpCode > 0) ? http.getString() : "";
  http.end();

  if (httpCode == HTTP_CODE_OK || httpCode == HTTP_CODE_CREATED) {
    Serial.printf("[HTTP] SUCCESS (%d) → %s\n", httpCode, response.c_str());
    return true;
  }

  // Negative codes are ESP-side TCP errors, positive are HTTP error responses
  if (httpCode < 0) {
    Serial.printf("[HTTP] TCP ERROR: %d (%s)\n", httpCode, HTTPClient::errorToString(httpCode).c_str());
  } else {
    Serial.printf("[HTTP] SERVER ERROR: %d → %s\n", httpCode, response.c_str());
  }
  return false;
}

// ─── UTILS ───────────────────────────────────────────────────────────────────
void blinkLED(int times) {
  for (int i = 0; i < times; i++) {
    digitalWrite(LED_PIN, HIGH);
    delay(100);
    digitalWrite(LED_PIN, LOW);
    delay(100);
  }
}
