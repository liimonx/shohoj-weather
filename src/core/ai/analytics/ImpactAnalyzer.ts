export interface HealthAdvisory {
  type: 'uv' | 'air_quality' | 'allergy' | 'general';
  severity: 'low' | 'moderate' | 'high' | 'extreme';
  title: string;
  description: string;
  recommendations: string[];
}

export interface ActivityRecommendation {
  type: 'indoor' | 'outdoor' | 'both';
  activities: Array<{
    name: string;
    suitability: number;
    notes?: string;
  }>;
}

export interface WeatherImpact {
  category: 'transportation' | 'agriculture' | 'energy' | 'health' | 'recreation';
  severity: 'low' | 'medium' | 'high';
  description: string;
  recommendations: string[];
}

export class ImpactAnalyzer {
  analyzeHealthImpact(
    uvIndex: number,
    temperature: number,
    humidity: number,
    airQuality: number = 50
  ): HealthAdvisory[] {
    const advisories: HealthAdvisory[] = [];

    if (uvIndex >= 6) {
      advisories.push({
        type: 'uv',
        severity: uvIndex >= 11 ? 'extreme' : uvIndex >= 8 ? 'high' : 'moderate',
        title: 'UV Exposure Warning',
        description: `UV index is ${uvIndex}. Protect your skin and eyes.`,
        recommendations: [
          'Apply sunscreen with SPF 30+',
          'Wear protective clothing and sunglasses',
          'Seek shade during midday hours',
        ],
      });
    }

    if (temperature > 35 || temperature < 0) {
      advisories.push({
        type: 'general',
        severity: temperature > 40 || temperature < -10 ? 'extreme' : 'high',
        title: temperature > 35 ? 'Heat Advisory' : 'Cold Advisory',
        description: temperature > 35
          ? `Temperature is ${temperature}°C. Risk of heat-related illness.`
          : `Temperature is ${temperature}°C. Risk of hypothermia.`,
        recommendations: temperature > 35
          ? ['Stay hydrated', 'Avoid strenuous activity', 'Stay in air-conditioned spaces']
          : ['Dress in warm layers', 'Limit outdoor exposure', 'Keep emergency supplies'],
      });
    }

    if (humidity > 85 && temperature > 25) {
      advisories.push({
        type: 'general',
        severity: 'moderate',
        title: 'High Humidity Advisory',
        description: `Humidity is ${humidity}%. May feel hotter than actual temperature.`,
        recommendations: [
          'Take frequent breaks in cool areas',
          'Wear lightweight, breathable clothing',
          'Monitor for signs of heat exhaustion',
        ],
      });
    }

    return advisories;
  }

  getActivityRecommendations(
    temperature: number,
    condition: string,
    windSpeed: number,
    precipitation: number
  ): ActivityRecommendation {
    const outdoorActivities = [
      { name: 'Jogging', minTemp: 5, maxTemp: 30, maxWind: 30, maxPrecip: 20 },
      { name: 'Cycling', minTemp: 10, maxTemp: 35, maxWind: 25, maxPrecip: 30 },
      { name: 'Swimming', minTemp: 20, maxTemp: 35, maxWind: 20, maxPrecip: 10 },
      { name: 'Hiking', minTemp: 0, maxTemp: 25, maxWind: 20, maxPrecip: 30 },
      { name: 'Golf', minTemp: 15, maxTemp: 30, maxWind: 25, maxPrecip: 40 },
      { name: 'Tennis', minTemp: 15, maxTemp: 30, maxWind: 20, maxPrecip: 20 },
      { name: 'Football/Soccer', minTemp: 10, maxTemp: 25, maxWind: 20, maxPrecip: 30 },
      { name: 'Picnic', minTemp: 18, maxTemp: 28, maxWind: 15, maxPrecip: 20 },
    ];

    const indoorActivities = [
      { name: 'Gym Workout', suitability: 0.9 },
      { name: 'Swimming (Indoor)', suitability: 0.85 },
      { name: 'Yoga', suitability: 0.95 },
      { name: 'Basketball', suitability: 0.8 },
      { name: 'Bowling', suitability: 0.75 },
    ];

    const isOutdoorCondition = ['clear', 'sunny', 'partly-cloudy'].includes(condition);
    const suitableForOutdoor = isOutdoorCondition &&
      temperature >= 5 && temperature <= 35 &&
      windSpeed < 30 &&
      precipitation < 30;

    const outdoorSuitable = outdoorActivities
      .filter(a =>
        temperature >= a.minTemp &&
        temperature <= a.maxTemp &&
        windSpeed <= a.maxWind &&
        precipitation <= a.maxPrecip
      )
      .map(a => ({
        name: a.name,
        suitability: this.calculateSuitability(temperature, windSpeed, precipitation, a),
      }))
      .sort((a, b) => b.suitability - a.suitability);

    const indoorSuitable = indoorActivities.map(a => ({
      name: a.name,
      suitability: a.suitability,
    }));

    return {
      type: suitableForOutdoor ? 'outdoor' : precipitation > 60 ? 'indoor' : 'both',
      activities: suitableForOutdoor
        ? [...outdoorSuitable.slice(0, 4), ...indoorSuitable.slice(0, 2)]
        : indoorSuitable,
    };
  }

  private calculateSuitability(
    temperature: number,
    windSpeed: number,
    precipitation: number,
    activity: { minTemp: number; maxTemp: number; maxWind: number; maxPrecip: number }
  ): number {
    const tempScore = 1 - Math.abs((temperature - (activity.minTemp + activity.maxTemp) / 2) /
      ((activity.maxTemp - activity.minTemp) / 2));
    const windScore = 1 - (windSpeed / activity.maxWind);
    const precipScore = 1 - (precipitation / activity.maxPrecip);

    return Math.round(Math.max(0, Math.min(1, (tempScore + windScore + precipScore) / 3)) * 100) / 100;
  }

  analyzeWeatherImpact(
    windSpeed: number,
    precipitation: number,
    visibility: number,
    temperature: number
  ): WeatherImpact[] {
    const impacts: WeatherImpact[] = [];

    if (windSpeed > 50) {
      impacts.push({
        category: 'transportation',
        severity: 'high',
        description: 'Strong winds may cause vehicle instability, especially for high-profile vehicles.',
        recommendations: ['Reduce speed', 'Maintain firm steering', 'Be cautious of debris'],
      });
    }

    if (visibility < 1) {
      impacts.push({
        category: 'transportation',
        severity: 'high',
        description: 'Very low visibility due to fog, heavy rain, or snow.',
        recommendations: ['Use low beam headlights', 'Reduce speed significantly', 'Consider postponing travel'],
      });
    }

    if (precipitation > 80 && temperature > 0) {
      impacts.push({
        category: 'transportation',
        severity: 'medium',
        description: 'Heavy rain may cause hydroplaning and reduced visibility.',
        recommendations: ['Slow down', 'Maintain safe distance', 'Avoid sudden braking'],
      });
    }

    if (temperature > 35) {
      impacts.push({
        category: 'energy',
        severity: 'high',
        description: 'High cooling demand expected. Grid may experience peak load.',
        recommendations: ['Set thermostats to higher temperatures', 'Avoid major appliance use during peak hours'],
      });
    }

    return impacts;
  }
}
