import { useEffect, useState, useRef } from "react";
import {
    MapContainer,
    TileLayer,
    Marker,
    Popup,
    useMap,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "leaflet-routing-machine";
import "leaflet-routing-machine/dist/leaflet-routing-machine.css";

/* ---------------- FIX MARKER ---------------- */
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl:
        "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
    iconUrl:
        "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
    shadowUrl:
        "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

/* ---------------- AUTO FOLLOW ---------------- */
function AutoFollow({ position }) {
    const map = useMap();
    useEffect(() => {
        if (position) map.setView(position, map.getZoom(), { animate: true });
    }, [position]);
    return null;
}

/* ---------------- ROUTING ---------------- */
function Routing({ position, destination, setInfo }) {
    const map = useMap();
    const routingRef = useRef(null);

    useEffect(() => {
        if (!position || !destination || !L.Routing) return;

        if (routingRef.current) map.removeControl(routingRef.current);

        routingRef.current = L.Routing.control({
            waypoints: [
                L.latLng(position[0], position[1]),
                L.latLng(destination[0], destination[1]),
            ],
            show: false,
            addWaypoints: false,
            routeWhileDragging: false,
            createMarker: () => null,
        }).addTo(map);

        routingRef.current.on("routesfound", (e) => {
            const route = e.routes[0];
            const distance = (route.summary.totalDistance / 1000).toFixed(1);
            const time = (route.summary.totalTime / 60).toFixed(0);

            setInfo({ distance, time });

            const speech = new SpeechSynthesisUtterance(
                `Route started. Distance ${distance} kilometers. Estimated time ${time} minutes.`
            );
            window.speechSynthesis.speak(speech);
        });

        return () => {
            if (routingRef.current) map.removeControl(routingRef.current);
        };
    }, [position, destination]);

    return null;
}

/* ---------------- MAIN COMPONENT ---------------- */
export default function SmartMaps() {
    const [position, setPosition] = useState(null);
    const [destination, setDestination] = useState(null);
    const [info, setInfo] = useState(null);
    const [darkMode, setDarkMode] = useState(false);
    const [speed, setSpeed] = useState(0);
    const [heading, setHeading] = useState(0);
    const [prevSpeed, setPrevSpeed] = useState(0);

    /* -------- LIVE GPS TRACKING -------- */
    useEffect(() => {
        if (!navigator.geolocation) {
            alert("Geolocation not supported");
            return;
        }

        const watcher = navigator.geolocation.watchPosition(
            (pos) => {
                const { latitude, longitude, speed, heading } = pos.coords;

                setPosition([latitude, longitude]);

                if (speed !== null) {
                    const kmh = (speed * 3.6).toFixed(1);
                    setPrevSpeed(kmh);
                    setSpeed(kmh);

                    /* Overspeed Warning */
                    if (kmh > 60) {
                        const alertVoice = new SpeechSynthesisUtterance(
                            "Warning. You are overspeeding."
                        );
                        window.speechSynthesis.speak(alertVoice);
                    }

                    /* Sudden Stop Detection */
                    if (prevSpeed > 40 && kmh < 5) {
                        const emergency = new SpeechSynthesisUtterance(
                            "Emergency braking detected."
                        );
                        window.speechSynthesis.speak(emergency);
                    }
                }

                if (heading !== null) setHeading(heading);
            },
            (err) => console.log(err),
            { enableHighAccuracy: true }
        );

        return () => navigator.geolocation.clearWatch(watcher);
    }, [prevSpeed]);

    if (!position)
        return (
            <div className="min-h-screen flex items-center justify-center bg-black text-white">
                🚀 Initializing Smart Navigation...
            </div>
        );

    /* -------- SPEED COLOR -------- */
    const speedColor =
        speed > 80 ? "red" : speed > 50 ? "orange" : "limegreen";

    return (
        <div style={{ height: "100vh", position: "relative" }}>

            {/* DARK MODE BUTTON */}
            <button
                onClick={() => setDarkMode(!darkMode)}
                style={{
                    position: "absolute",
                    top: 20,
                    right: 20,
                    zIndex: 1000,
                    padding: 10,
                    background: "#000",
                    color: "#fff",
                    borderRadius: 10,
                }}
            >
                {darkMode ? "☀ Day" : "🌙 Night"}
            </button>

            {/* SPEEDOMETER */}
            <div
                style={{
                    position: "absolute",
                    bottom: 20,
                    left: 20,
                    zIndex: 1000,
                    padding: 15,
                    background: "#111",
                    color: speedColor,
                    borderRadius: 15,
                    fontSize: 22,
                    fontWeight: "bold",
                }}
            >
                🚗 {speed} km/h
            </div>

            {/* COMPASS */}
            <div
                onClick={() => setHeading(0)}  // Reset to North
                style={{
                    position: "absolute",
                    bottom: 40,
                    right: 20,
                    zIndex: 1000,
                    width: 60,
                    height: 60,
                    background: "#111",
                    borderRadius: "50%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    cursor: "pointer",
                    transition: "transform 0.3s ease",
                    transform: `rotate(${heading}deg)`,
                    color: "#fff",
                    fontSize: 28,
                }}
            >
                🧭
            </div>

            {/* ROUTE INFO */}
            {info && (
                <div
                    style={{
                        position: "absolute",
                        bottom: 30,
                        left: 20,
                        zIndex: 1000,
                        padding: 15,
                        background: "#000",
                        color: "#fff",
                        borderRadius: 15,
                    }}
                >
                    📍 {info.distance} km <br />
                    ⏱ {info.time} mins
                </div>
            )}

            {/* CLEAR ROUTE BUTTON */}
            {destination && (
                <button
                    onClick={() => {
                        setDestination(null);
                        setInfo(null);
                    }}
                    style={{
                        position: "absolute",
                        bottom: 30,
                        right: 20,
                        zIndex: 1000,
                        padding: 10,
                        background: "red",
                        color: "#fff",
                        borderRadius: 10,
                    }}
                >
                    ❌ Clear Route
                </button>
            )}

            <MapContainer
                center={position}
                zoom={16}
                style={{ height: "100%", width: "100%" }}
                whenCreated={(map) => {
                    map.on("click", (e) => {
                        setDestination([e.latlng.lat, e.latlng.lng]);
                    });
                }}
            >
                <TileLayer
                    url={
                        darkMode
                            ? "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                            : "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    }
                />

                <Marker position={position}>
                    <Popup>🚗 Rider Location</Popup>
                </Marker>

                {destination && (
                    <Marker position={destination}>
                        <Popup>📍 Destination</Popup>
                    </Marker>
                )}

                <AutoFollow position={position} />

                {destination && (
                    <Routing
                        position={position}
                        destination={destination}
                        setInfo={setInfo}
                    />
                )}
            </MapContainer>
        </div>
    );
}