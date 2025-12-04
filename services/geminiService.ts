import { GoogleGenAI } from "@google/genai";
import { TelemetryData, AccidentReport } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const analyzeCrashData = async (
  telemetry: TelemetryData
): Promise<AccidentReport> => {
  try {
    const prompt = `
      CRASH TELEMETRY DATA:
      Speed at impact: ${telemetry.speed.toFixed(1)} km/h
      G-Force Data (ADXL345):
      - X-Axis (Side-to-Side): ${telemetry.gForceX.toFixed(2)} g
      - Y-Axis (Front-to-Back): ${telemetry.gForceY.toFixed(2)} g
      - Z-Axis (Vertical): ${telemetry.gForceZ.toFixed(2)} g
      Location Coordinates: ${telemetry.location.lat}, ${telemetry.location.lng}
      
      TASK:
      1. Analyze the type of crash (e.g., rollover, rear-end, T-bone) based on the specific X/Y/Z G-force values.
      2. Provide immediate first aid advice relevant to the crash type.
      3. Use Google Maps to find the nearest 3 hospitals or medical centers to the provided coordinates.
      
      The output must be helpful, concise, and formatted for emergency reading.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        tools: [{ googleMaps: {} }],
        toolConfig: {
          retrievalConfig: {
            latLng: {
              latitude: telemetry.location.lat,
              longitude: telemetry.location.lng
            }
          }
        },
        systemInstruction: "You are an emergency response AI assistant. Analyze car accident telemetry data. Be calm, precise, and prioritize life-saving information.",
      },
    });

    // Parse the text response for severity and advice
    const text = response.text || "Analysis pending...";
    
    // Extract grounding chunks for hospitals if available in this model version
    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    
    // In a production app, we would process groundingChunks here to create actionable links.
    // For this demo, we rely on the generated text which summarizes the findings.
    
    return {
      severity: "Analyzed", 
      advice: text,
      nearbyHospitals: [] // UI will rely on text content for now
    };

  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    return {
      severity: "Unknown",
      advice: "Could not connect to AI services. Please contact emergency services immediately (911/112).",
      nearbyHospitals: []
    };
  }
};

export const generateArduinoCode = async (): Promise<string> => {
    // Generate a helper snippet for the user with API Key integration
    return `
/*
 * GuardianLink Hardware Firmware
 * Hardware: Arduino UNO, SIM800L (GSM), NEO-6M (GPS), ADXL345 (Accelerometer)
 */

#include <SoftwareSerial.h>
#include <TinyGPS++.h>
#include <Wire.h>
#include <Adafruit_Sensor.h>
#include <Adafruit_ADXL345_U.h>

// --- API Configuration ---
const String API_KEY = "YOUR_APP_API_KEY_HERE"; 
const String SERVER_URL = "http://guardianlink-api.com/telemetry"; 

// --- Pin Definitions ---
SoftwareSerial gsm(7, 8); // RX, TX
SoftwareSerial gps(4, 3); // RX, TX

// --- Global Objects ---
TinyGPSPlus gpsParser;
Adafruit_ADXL345_Unified accel = Adafruit_ADXL345_Unified(12345);

void setup() {
  Serial.begin(9600);
  gsm.begin(9600);
  gps.begin(9600);
  
  if(!accel.begin()) {
    Serial.println("No ADXL345 detected");
    while(1);
  }
  
  // Set Range
  accel.setRange(ADXL345_RANGE_16_G);
  
  Serial.println("GuardianLink Hardware initialized...");
  connectGSM();
}

void loop() {
  // 1. Read Accelerometer (X, Y, Z Axis)
  sensors_event_t event; 
  accel.getEvent(&event);
  
  float x = event.acceleration.x;
  float y = event.acceleration.y;
  float z = event.acceleration.z;
  
  // Print Raw Data for Debug
  Serial.print("X: "); Serial.print(x);
  Serial.print("  Y: "); Serial.print(y);
  Serial.print("  Z: "); Serial.print(z);
  Serial.println(" m/s^2");

  // 2. Detect Crash (Threshold > 2.5G approx 25 m/s^2)
  if (abs(x) > 25 || abs(y) > 25) {
     Serial.println("CRASH DETECTED!");
     sendAlert(x, y, z);
  }
  
  // 3. Update GPS
  while (gps.available() > 0) {
    gpsParser.encode(gps.read());
  }

  delay(100);
}

void connectGSM() {
  gsm.println("AT");
  delay(1000);
  gsm.println("AT+CPIN?");
  delay(1000);
  gsm.println("AT+CREG?");
  delay(1000);
  gsm.println("AT+CGATT=1");
  delay(1000);
}

void sendAlert(float x, float y, float z) {
  // SMS Alert
  gsm.println("AT+CMGF=1"); 
  delay(1000);
  gsm.println("AT+CMGS=\"+1234567890\""); // Emergency Number
  delay(1000);
  
  String msg = "CRASH DETECTED! API_KEY:" + API_KEY;
  msg += " X:" + String(x) + " Y:" + String(y) + " Z:" + String(z);
  if (gpsParser.location.isValid()) {
    msg += " Lat:" + String(gpsParser.location.lat(), 6);
    msg += " Lng:" + String(gpsParser.location.lng(), 6);
  }
  
  gsm.print(msg);
  gsm.write(26); // End SMS
}
    `;
}