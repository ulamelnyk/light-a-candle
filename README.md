# Light a Candle - Virtual Sanctuary

A full-stack web application that offers a quiet digital space to light a virtual candle, set a private intention, and watch it burn for 24 hours alongside others from around the world.

## Features

- **Customizable Candles:** Choose from five warm wax tones with real-time visual preview and animated flame flicker.
- **Privacy by Design:** Personal intentions and wishes are never stored in the database or displayed publicly only the author's name (or *Anonymous*), country, and remaining burn time appear on the Sanctuary Stand.
- **Global Country Selector:** Built-in searchable dropdown featuring all world countries via the `Intl.DisplayNames` API.
- **24-Hour Lifecycle & Auto-Cleanup:** Each candle burns for exactly 24 hours with a live `HH:MM:SS` countdown timer. A background Spring `@Scheduled` task automatically purges expired candles from the database.

## Tech Stack

- **Backend:** Java 17, Spring Boot (Spring Web, Spring Data JPA, Bean Validation)
- **Database:** H2 File-Based Database (easily configurable for PostgreSQL in production)
- **Frontend:** Vanilla JavaScript (ES6+), HTML5, CSS3 (Custom Properties & Keyframe Animations)
- **Build Tool:** Maven

## Project Structure

```text
light-a-candle/
├── src/main/java/com/sanctuary/lightacandle/
│   ├── controller/     # REST API endpoints & 24h cleanup scheduler
│   ├── model/          # JPA Entity definitions
│   └── repository/     # Spring Data JPA queries
└── src/main/resources/
    ├── static/         # Frontend assets (index.html, style.css, script.js)
    └── application.properties
