import { PredictionEngine } from '../engines/PredictionEngine';
import { TrendAnalyzer } from '../analytics/TrendAnalyzer';
import { ImpactAnalyzer } from '../analytics/ImpactAnalyzer';

export interface InsightContext {
  temperature: number;
  feelsLike: number;
  humidity: number;
  windSpeed: number;
  uvIndex: number;
  visibility: number;
  pressure: number;
  cloudCover: number;
  precipitation: number;
  condition: string;
  hour: number;
  month: number;
  location?: string;
}

export interface GeneratedInsight {
  id: string;
  type: 'recommendation' | 'alert' | 'forecast' | 'health' | 'activity';
  title: string;
  description: string;
  confidence: number;
  priority: 'low' | 'medium' | 'high';
  action?: {
    label: string;
    handler?: () => void;
  };
  metadata?: Record<string, unknown>;
}

export class InsightGenerator {
  private predictionEngine: PredictionEngine;
  private trendAnalyzer: TrendAnalyzer;
  private impactAnalyzer: ImpactAnalyzer;

  constructor() {
    this.predictionEngine = new PredictionEngine();
    this.trendAnalyzer = new TrendAnalyzer();
    this.impactAnalyzer = new ImpactAnalyzer();
  }

  generateInsights(context: InsightContext): GeneratedInsight[] {
    const insights: GeneratedInsight[] = [];

    insights.push(...this.generateTemperatureInsights(context));
    insights.push(...this.generateWeatherConditionInsights(context));
    insights.push(...this.generateHealthInsights(context));
    insights.push(...this.generateActivityInsights(context));
    insights.push(...this.generateAlertInsights(context));

    return this.prioritizeInsights(insights);
  }

  private generateTemperatureInsights(context: InsightContext): GeneratedInsight[] {
    const insights: GeneratedInsight[] = [];

    const prediction = this.predictionEngine.predictTemperature({
      currentTemp: context.temperature,
      humidity: context.humidity,
      pressure: context.pressure,
      windSpeed: context.windSpeed,
      cloudCover: context.cloudCover,
      uvIndex: context.uvIndex,
      hour: context.hour,
      month: context.month,
    });

    if (context.temperature > 35) {
      insights.push({
        id: `temp-hot-${Date.now()}`,
        type: 'alert',
        title: 'Extreme Heat Warning',
        description: `Temperature is ${context.temperature}°C (feels like ${context.feelsLike}°C). Stay hydrated and avoid prolonged sun exposure.`,
        confidence: 0.95,
        priority: 'high',
        metadata: { temperature: context.temperature, feelsLike: context.feelsLike },
      });
    } else if (context.temperature > 30) {
      insights.push({
        id: `temp-warm-${Date.now()}`,
        type: 'recommendation',
        title: 'Hot Weather Advisory',
        description: `It's ${context.temperature}°C outside. Consider staying hydrated and wearing light clothing.`,
        confidence: 0.92,
        priority: 'medium',
      });
    } else if (context.temperature < 0) {
      insights.push({
        id: `temp-cold-${Date.now()}`,
        type: 'alert',
        title: 'Freezing Conditions',
        description: `Temperature is ${context.temperature}°C. Risk of ice on roads and hypothermia. Dress warmly.`,
        confidence: 0.95,
        priority: 'high',
      });
    } else if (context.temperature < 10) {
      insights.push({
        id: `temp-cool-${Date.now()}`,
        type: 'recommendation',
        title: 'Cold Weather Advisory',
        description: `It's ${context.temperature}°C outside. Wear layered clothing when going out.`,
        confidence: 0.88,
        priority: 'low',
      });
    }

    if (prediction.trend === 'rising' && context.temperature > 25) {
      insights.push({
        id: `temp-rising-${Date.now()}`,
        type: 'forecast',
        title: 'Temperature Rising',
        description: `Expect temperatures to increase throughout the day. Peak heat expected in afternoon hours.`,
        confidence: prediction.confidence,
        priority: 'medium',
      });
    }

    if (Math.abs(context.temperature - context.feelsLike) > 5) {
      insights.push({
        id: `feels-like-${Date.now()}`,
        type: 'forecast',
        title: 'Temperature vs Feels Like',
        description: `Feels like ${context.feelsLike}°C due to wind and humidity. Dress accordingly.`,
        confidence: 0.9,
        priority: 'medium',
      });
    }

    return insights;
  }

  private generateWeatherConditionInsights(context: InsightContext): GeneratedInsight[] {
    const insights: GeneratedInsight[] = [];

    const precipPrediction = this.predictionEngine.predictPrecipitation(
      context.humidity,
      context.cloudCover,
      context.pressure,
      context.temperature
    );

    if (precipPrediction.probability > 0.6) {
      insights.push({
        id: `precip-${Date.now()}`,
        type: precipPrediction.probability > 0.8 ? 'alert' : 'forecast',
        title: precipPrediction.type === 'rain' ? 'Rain Expected' : 'Snow Expected',
        description: `${Math.round(precipPrediction.probability * 100)}% chance of ${precipPrediction.type}. ${precipPrediction.type === 'rain' ? 'Carry an umbrella.' : 'Dress warmly and be careful on roads.'}`,
        confidence: precipPrediction.probability,
        priority: precipPrediction.probability > 0.8 ? 'high' : 'medium',
      });
    }

    if (context.condition === 'thunderstorm') {
      insights.push({
        id: `thunderstorm-${Date.now()}`,
        type: 'alert',
        title: 'Thunderstorm Alert',
        description: 'Thunderstorms in the area. Seek shelter and avoid open areas. Stay away from windows.',
        confidence: 0.95,
        priority: 'high',
      });
    }

    if (context.windSpeed > 40) {
      insights.push({
        id: `wind-${Date.now()}`,
        type: 'alert',
        title: 'Strong Wind Warning',
        description: `Wind speeds of ${context.windSpeed} km/h. Secure loose objects and exercise caution while driving.`,
        confidence: 0.95,
        priority: 'high',
      });
    } else if (context.windSpeed > 25) {
      insights.push({
        id: `wind-moderate-${Date.now()}`,
        type: 'recommendation',
        title: 'Windy Conditions',
        description: `Wind speeds of ${context.windSpeed} km/h. May affect outdoor activities.`,
        confidence: 0.9,
        priority: 'low',
      });
    }

    if (context.visibility < 2) {
      insights.push({
        id: `visibility-${Date.now()}`,
        type: 'alert',
        title: 'Low Visibility Warning',
        description: `Visibility is only ${context.visibility} km. Drive carefully and use fog lights if available.`,
        confidence: 0.95,
        priority: 'high',
      });
    }

    return insights;
  }

  private generateHealthInsights(context: InsightContext): GeneratedInsight[] {
    const insights: GeneratedInsight[] = [];

    if (context.uvIndex >= 6) {
      const severity = context.uvIndex >= 11 ? 'Extreme' : context.uvIndex >= 8 ? 'Very High' : 'High';
      insights.push({
        id: `uv-${Date.now()}`,
        type: 'health',
        title: `${severity} UV Index`,
        description: `UV index is ${context.uvIndex}. Apply sunscreen SPF 30+ and wear protective clothing.`,
        confidence: 0.95,
        priority: context.uvIndex >= 8 ? 'high' : 'medium',
        action: { label: 'Learn More' },
      });
    }

    const healthAdvisories = this.impactAnalyzer.analyzeHealthImpact(
      context.uvIndex,
      context.temperature,
      context.humidity
    );

    healthAdvisories.forEach((advisory, index) => {
      insights.push({
        id: `health-${index}-${Date.now()}`,
        type: 'health',
        title: advisory.title,
        description: advisory.description,
        confidence: 0.9,
        priority: advisory.severity === 'high' || advisory.severity === 'extreme' ? 'high' : 'medium',
        action: { label: 'View Recommendations' },
      });
    });

    return insights;
  }

  private generateActivityInsights(context: InsightContext): GeneratedInsight[] {
    const insights: GeneratedInsight[] = [];

    const activityRec = this.impactAnalyzer.getActivityRecommendations(
      context.temperature,
      context.condition,
      context.windSpeed,
      context.precipitation
    );

    const topActivity = activityRec.activities[0];

    if (topActivity && activityRec.type === 'outdoor') {
      insights.push({
        id: `activity-outdoor-${Date.now()}`,
        type: 'activity',
        title: 'Great for Outdoor Activities',
        description: `Perfect weather for ${topActivity.name.toLowerCase()}. Get outside and enjoy!`,
        confidence: topActivity.suitability,
        priority: 'low',
      });
    } else if (activityRec.type === 'indoor') {
      insights.push({
        id: `activity-indoor-${Date.now()}`,
        type: 'activity',
        title: 'Indoor Activities Recommended',
        description: `Consider indoor options like ${topActivity?.name.toLowerCase() || 'gym workout'} today.`,
        confidence: 0.85,
        priority: 'low',
      });
    }

    return insights;
  }

  private generateAlertInsights(context: InsightContext): GeneratedInsight[] {
    const insights: GeneratedInsight[] = [];

    const weatherImpacts = this.impactAnalyzer.analyzeWeatherImpact(
      context.windSpeed,
      context.precipitation,
      context.visibility,
      context.temperature
    );

    weatherImpacts
      .filter(impact => impact.severity === 'high')
      .forEach((impact, index) => {
        insights.push({
          id: `impact-${index}-${Date.now()}`,
          type: 'alert',
          title: `${impact.category.charAt(0).toUpperCase() + impact.category.slice(1)} Alert`,
          description: impact.description,
          confidence: 0.9,
          priority: 'high',
        });
      });

    return insights;
  }

  private prioritizeInsights(insights: GeneratedInsight[]): GeneratedInsight[] {
    return insights.sort((a, b) => {
      const priorityOrder = { high: 0, medium: 1, low: 2 };
      const priorityDiff = priorityOrder[a.priority] - priorityOrder[b.priority];
      if (priorityDiff !== 0) return priorityDiff;
      return b.confidence - a.confidence;
    });
  }
}
