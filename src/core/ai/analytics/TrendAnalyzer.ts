export interface TrendData {
  direction: 'up' | 'down' | 'stable';
  rate: number;
  predictedValue: number;
}

export interface WeatherTrend {
  temperature: TrendData;
  humidity: TrendData;
  pressure: TrendData;
  wind: TrendData;
}

export class TrendAnalyzer {
  analyzeTrend(values: number[]): TrendData {
    if (values.length < 2) {
      return { direction: 'stable', rate: 0, predictedValue: values[0] || 0 };
    }

    const n = values.length;
    const sumX = (n * (n - 1)) / 2;
    const sumY = values.reduce((a, b) => a + b, 0);
    const sumXY = values.reduce((sum, y, x) => sum + x * y, 0);
    const sumX2 = (n * (n - 1) * (2 * n - 1)) / 6;

    const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
    const intercept = (sumY - slope * sumX) / n;

    const direction: TrendData['direction'] =
      slope > 0.1 ? 'up' : slope < -0.1 ? 'down' : 'stable';

    const rate = Math.abs(slope);
    const predictedValue = intercept + slope * n;

    return {
      direction,
      rate: Math.round(rate * 100) / 100,
      predictedValue: Math.round(predictedValue * 10) / 10,
    };
  }

  analyzeWeatherTrend(hourlyData: Array<{ temperature: number; humidity: number; pressure: number; windSpeed: number }>): WeatherTrend {
    const temperatures = hourlyData.map(d => d.temperature);
    const humidities = hourlyData.map(d => d.humidity);
    const pressures = hourlyData.map(d => d.pressure);
    const winds = hourlyData.map(d => d.windSpeed);

    return {
      temperature: this.analyzeTrend(temperatures),
      humidity: this.analyzeTrend(humidities),
      pressure: this.analyzeTrend(pressures),
      wind: this.analyzeTrend(winds),
    };
  }

  detectAnomalies(values: number[], threshold: number = 2): number[] {
    if (values.length < 3) return [];

    const mean = values.reduce((a, b) => a + b) / values.length;
    const stdDev = Math.sqrt(
      values.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / values.length
    );

    const anomalies: number[] = [];
    values.forEach((value, index) => {
      if (Math.abs(value - mean) > threshold * stdDev) {
        anomalies.push(index);
      }
    });

    return anomalies;
  }

  calculateMovingAverage(values: number[], window: number = 3): number[] {
    if (values.length < window) return values;

    const result: number[] = [];
    for (let i = 0; i <= values.length - window; i++) {
      const windowValues = values.slice(i, i + window);
      const avg = windowValues.reduce((a, b) => a + b) / window;
      result.push(Math.round(avg * 10) / 10);
    }

    return result;
  }
}
