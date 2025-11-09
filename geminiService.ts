
import { GoogleGenAI, Type } from "@google/genai";
import type { WeatherData } from '../types';

const fetchWeatherData = async (
  city?: string,
  coords?: { lat: number; lon: number }
): Promise<WeatherData> => {
  if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable is not set.");
  }
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  const locationPrompt = city
    ? `for the city: ${city}`
    : `for the location with latitude ${coords?.lat} and longitude ${coords?.lon}`;

  const prompt = `Generate realistic weather data ${locationPrompt}. Provide the current weather, an hourly forecast for the next 12 hours, and a daily forecast for the next 7 days. Ensure city and country names are accurate. Use appropriate icons from the provided list.`;

  const weatherSchema = {
    type: Type.OBJECT,
    properties: {
      current: {
        type: Type.OBJECT,
        properties: {
          temperature: { type: Type.NUMBER, description: "Current temperature in Celsius." },
          feelsLike: { type: Type.NUMBER, description: "What the temperature feels like in Celsius." },
          minTemp: { type: Type.NUMBER, description: "Minimum temperature for the day in Celsius." },
          maxTemp: { type: Type.NUMBER, description: "Maximum temperature for the day in Celsius." },
          condition: { type: Type.STRING, description: "A brief description of the weather condition (e.g., 'Partly Cloudy')." },
          humidity: { type: Type.NUMBER, description: "Humidity percentage (0-100)." },
          windSpeed: { type: Type.NUMBER, description: "Wind speed in km/h." },
          uvIndex: { type: Type.NUMBER, description: "UV index (0-11+)." },
          city: { type: Type.STRING, description: "The name of the city." },
          country: { type: Type.STRING, description: "The 2-letter country code (e.g., US, JP)." },
          icon: { type: Type.STRING, description: "Icon name: Sunny, Cloudy, PartlyCloudy, Rain, Thunderstorm, Snow, Fog, Wind" },
          sunrise: { type: Type.STRING, description: "Sunrise time in HH:MM format." },
          sunset: { type: Type.STRING, description: "Sunset time in HH:MM format." },
        },
        required: ["temperature", "feelsLike", "minTemp", "maxTemp", "condition", "humidity", "windSpeed", "uvIndex", "city", "country", "icon", "sunrise", "sunset"]
      },
      hourly: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            time: { type: Type.STRING, description: "The hour in HH:00 format." },
            temperature: { type: Type.NUMBER, description: "Temperature in Celsius." },
            condition: { type: Type.STRING, description: "Weather condition description." },
            icon: { type: Type.STRING, description: "Icon name: Sunny, Cloudy, PartlyCloudy, Rain, Thunderstorm, Snow, Fog, Wind" },
          },
          required: ["time", "temperature", "condition", "icon"]
        }
      },
      daily: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            date: { type: Type.STRING, description: "Date in YYYY-MM-DD format." },
            day: { type: Type.STRING, description: "Day of the week (e.g., 'Monday')." },
            minTemp: { type: Type.NUMBER, description: "Minimum temperature in Celsius." },
            maxTemp: { type: Type.NUMBER, description: "Maximum temperature in Celsius." },
            condition: { type: Type.STRING, description: "Weather condition description." },
            icon: { type: Type.STRING, description: "Icon name: Sunny, Cloudy, PartlyCloudy, Rain, Thunderstorm, Snow, Fog, Wind" },
          },
          required: ["date", "day", "minTemp", "maxTemp", "condition", "icon"]
        }
      }
    },
    required: ["current", "hourly", "daily"]
  };
  
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: prompt,
    config: {
      responseMimeType: 'application/json',
      responseSchema: weatherSchema,
    }
  });

  const jsonString = response.text.trim();
  return JSON.parse(jsonString) as WeatherData;
};

export { fetchWeatherData };
