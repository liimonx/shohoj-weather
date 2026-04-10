export interface PredictionInput {
  currentTemp: number;
  humidity: number;
  pressure: number;
  windSpeed: number;
  cloudCover: number;
  uvIndex: number;
  hour: number;
  month: number;
}

export interface PredictionOutput {
  temperature: number;
  confidence: number;
  trend: 'rising' | 'falling' | 'stable';
  severeWeatherLikely: boolean;
}

export interface WeatherPattern {
  type: 'hot' | 'cold' | 'warm' | 'cool' | 'mild';
  stability: number;
  changeProbability: number;
}

export class PredictionEngine {
  private historicalAccuracy = 0.85;

  predictTemperature(input: PredictionInput): PredictionOutput {
    const basePrediction = input.currentTemp;

    const hourFactor = this.getHourFactor(input.hour);
    const humidityFactor = this.getHumidityFactor(input.humidity);
    const pressureFactor = this.getPressureFactor(input.pressure);
    const cloudFactor = this.getCloudFactor(input.cloudCover);

    const predictedTemp = basePrediction +
      (hourFactor * 3) +
      (humidityFactor * 0.5) +
      (pressureFactor * 0.3) +
      (cloudFactor * 0.2);

    const confidence = this.calculateConfidence(input);
    const trend = this.determineTrend(input);
    const severeWeatherLikely = this.checkSevereWeather(input);

    return {
      temperature: Math.round(predictedTemp * 10) / 10,
      confidence,
      trend,
      severeWeatherLikely,
    };
  }

  private getHourFactor(hour: number): number {
    if (hour >= 6 && hour <= 14) {
      return (hour - 6) * 0.5;
    }
    if (hour > 14 && hour <= 20) {
      return (20 - hour) * 0.5;
    }
    return -2;
  }

  private getHumidityFactor(humidity: number): number {
    if (humidity > 80) return -1;
    if (humidity > 60) return -0.5;
    if (humidity < 30) return 1;
    return 0;
  }

  private getPressureFactor(pressure: number): number {
    if (pressure < 1000) return -1;
    if (pressure > 1020) return 1;
    return 0;
  }

  private getCloudFactor(cloudCover: number): number {
    if (cloudCover > 80) return -1;
    if (cloudCover > 50) return -0.5;
    return 0;
  }

  private calculateConfidence(input: PredictionInput): number {
    let confidence = 0.7;

    if (input.hour >= 6 && input.hour <= 18) {
      confidence += 0.1;
    }

    if (input.pressure >= 1000 && input.pressure <= 1020) {
      confidence += 0.1;
    }

    if (input.humidity >= 30 && input.humidity <= 70) {
      confidence += 0.1;
    }

    return Math.min(confidence, 0.95);
  }

  private determineTrend(input: PredictionInput): 'rising' | 'falling' | 'stable' {
    const pressureTrend = input.pressure < 1013 ? 'rising' : input.pressure > 1013 ? 'falling' : 'stable';
    const windIndicator = input.windSpeed > 20 ? 'falling' : input.windSpeed < 10 ? 'stable' : pressureTrend;

    return windIndicator;
  }

  private checkSevereWeather(input: PredictionInput): boolean {
    return (
      input.windSpeed > 50 ||
      input.pressure < 980 ||
      input.pressure > 1050 ||
      input.humidity > 95
    );
  }

  analyzePattern(inputs: PredictionInput[]): WeatherPattern {
    if (inputs.length < 3) {
      return { type: 'mild', stability: 0.5, changeProbability: 0.3 };
    }

    const avgTemp = inputs.reduce((sum, i) => sum + i.currentTemp, 0) / inputs.length;
    const tempVariance = inputs.reduce((sum, i) => sum + Math.pow(i.currentTemp - avgTemp, 2), 0) / inputs.length;
    const stability = Math.max(0, 1 - Math.sqrt(tempVariance) / 20);

    const pressureChanges = inputs.slice(1).map((input, i) =>
      Math.abs(input.pressure - inputs[i].pressure)
    );
    const avgPressureChange = pressureChanges.reduce((a, b) => a + b, 0) / pressureChanges.length;
    const changeProbability = Math.min(0.8, avgPressureChange / 10);

    let type: WeatherPattern['type'];
    if (avgTemp >= 30) type = 'hot';
    else if (avgTemp >= 20) type = 'warm';
    else if (avgTemp >= 10) type = 'mild';
    else if (avgTemp >= 0) type = 'cool';
    else type = 'cold';

    return { type, stability, changeProbability };
  }

  predictPrecipitation(
    humidity: number,
    cloudCover: number,
    pressure: number,
    temperature: number
  ): { probability: number; type: 'rain' | 'snow' | 'none' } {
    let probability = 0;

    if (humidity > 80) probability += 0.3;
    if (cloudCover > 70) probability += 0.2;
    if (pressure < 1005) probability += 0.3;

    probability = Math.min(probability, 0.9);

    let type: 'rain' | 'snow' | 'none' = 'none';
    if (probability > 0.3) {
      type = temperature < 2 ? 'snow' : 'rain';
    }

    return { probability, type };
  }

  getAccuracy(): number {
    return this.historicalAccuracy;
  }
}
