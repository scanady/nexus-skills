# Embedded Mode

Load this reference only when the user asks for embedded, IoT, edge-device, sensor, or ESP32 opportunities. Default research is software-first and does not use this file.

## Evaluate the whole system, not just the device

- **Device role:** sensing, actuation, local inference, secure gateway, offline-first interface, monitoring, control, or data capture.
- **Software layer:** firmware, mobile app, dashboard, cloud API, fleet management, alerts, analytics, workflow integration, OTA updates.
- **Practical constraints:** power, enclosure, calibration, connectivity, provisioning, support, compliance, physical installation, field failure, and unit economics.
- **Commercial wedge:** where a low-cost connected device creates proprietary data, automation, trust, compliance evidence, or workflow lock-in.

Prefer opportunities where the hardware is an enabling wedge and the durable business is software, data, workflow, compliance, or managed-service revenue. Treat hardware novelty as insufficient. Flag compliance, safety, installation, and support burdens for any regulated deployment.

## Vocabulary for queries and signal reading

ESP32 (S3, C3, C6 variants), ESP-IDF, Arduino, PlatformIO, Zephyr, Matter, Thread, BLE, Wi-Fi, LoRaWAN, MQTT, OTA updates, fleet management, sensor networks, TinyML, Home Assistant, industrial IoT.

Platform signals to watch: Home Assistant, Matter/Thread, ESP-IDF, Arduino, PlatformIO, Zephyr, Raspberry Pi, new ESP32 variants.

## Output

For an embedded ask, add a device-role line and a firmware/cloud split to each opportunity, then use this matrix after the shortlist.

Use this for ESP32, IoT, edge AI, or sensor-heavy asks.

```markdown
# Embedded Software Opportunity Matrix — [Domain]

| Rank | Opportunity | Customer | Device Role | Software Revenue Layer | Why ESP32 / Edge | Confidence | Key Risk |
|-----:|-------------|----------|-------------|-------------------------|------------------|------------|----------|
| 1 | [Name] | [segment] | [sense/control/infer/gateway] | [SaaS/data/service] | [cost/power/connectivity/local] | [H/M/L] | [risk] |
| 2 | [Name] | [segment] | [role] | [layer] | [reason] | [H/M/L] | [risk] |

## Top Pick
[Name] — [why it is strongest]

## Validation Sequence
1. [Customer pain validation]
2. [Technical feasibility validation]
3. [Economics validation]
```


## Sources

| Source | URL | Best For | Opportunity Signal |
|--------|-----|----------|--------------------|
| Espressif Blog | https://blog.espressif.com/ | ESP32 ecosystem updates | New chip capabilities, reference designs, dev tooling |
| Espressif Products | https://www.espressif.com/en/products/socs | ESP32 variants | Capability/cost envelope for embedded ideas |
| ESP-IDF GitHub | https://github.com/espressif/esp-idf | Firmware platform | Issues, examples, adoption, developer friction |
| Arduino Blog | https://blog.arduino.cc/ | Maker and embedded adoption | Hobbyist-to-commercial transitions |
| PlatformIO | https://platformio.org/ | Embedded dev workflows | Tooling pain and board ecosystem breadth |
| Zephyr Project | https://www.zephyrproject.org/ | RTOS and embedded systems | Industrial embedded trends |
| Hackaday | https://hackaday.com/ | Hardware hacks and prototypes | Emerging use cases and creative device patterns |
| Hackster | https://www.hackster.io/ | IoT projects | Prototype patterns with commercialization potential |
| Home Assistant Blog | https://www.home-assistant.io/blog/ | Smart home and local-first automation | User pain around integrations, privacy, devices, automation |
| TinyML Foundation | https://www.tinyml.org/ | Edge ML | Low-power inference and sensor intelligence |
| Embedded.com | https://www.embedded.com/ | Professional embedded market | Industrial adoption, constraints, vendor shifts |


## Queries

### ESP32 product patterns
```text
("ESP32" OR "ESP32-S3" OR "ESP32-C3" OR "ESP32-C6") ("monitoring" OR "sensor" OR "automation" OR "commercial" OR "fleet") after:[quarter_ago]
```

### ESP32 pain and tooling gaps
```text
("ESP32" OR "ESP-IDF" OR "PlatformIO") ("problem" OR "issue" OR "hard to" OR "OTA" OR "provisioning" OR "fleet management") after:[quarter_ago]
```

### Edge AI and TinyML
```text
("TinyML" OR "edge AI" OR "on-device AI" OR "local inference") ("sensor" OR "industrial" OR "monitoring" OR "predictive maintenance") after:[quarter_ago]
```

### Home Assistant and local-first automation
```text
(site:community.home-assistant.io OR site:home-assistant.io) ("integration" OR "sensor" OR "automation" OR "energy" OR "privacy" OR "offline") after:[quarter_ago]
```

### Industrial IoT gaps
```text
("industrial IoT" OR "remote monitoring" OR "predictive maintenance") ("small business" OR "low cost" OR "retrofit" OR "wireless sensor") after:[quarter_ago]
```


## Rule

For embedded asks, run at least one device query and one customer/application query, and add a sources row for each ecosystem you used.
