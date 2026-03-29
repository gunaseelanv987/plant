const getWeatherByLocation = async (lat, lon) => {
    try {
        // Open-Meteo provides free weather data without an API key!
        const res = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,precipitation`);
        const data = await res.json();
        
        if (!data.current) throw new Error("Could not retrieve weather data.");

        return {
            temperature: data.current.temperature_2m,
            humidity: data.current.relative_humidity_2m,
            rain: data.current.precipitation > 0,
            description: data.current.precipitation > 0 ? "Rainy conditions" : "Clear or cloudy conditions"
        };
    } catch (error) {
        console.error("Weather Service Error:", error);
        throw new Error("Could not check local weather.");
    }
};

module.exports = { getWeatherByLocation };
