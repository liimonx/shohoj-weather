import type { WeatherInsight } from '../AIWeatherService';

export interface NLUQuery {
  intent: 'current' | 'forecast' | 'comparison' | 'recommendation' | 'alert' | 'activity';
  entities: {
    location?: string;
    time?: string;
    condition?: string;
  };
  originalQuery: string;
}

export interface NLUResponse {
  answer: string;
  insights?: WeatherInsight[];
  confidence: number;
}

export class WeatherNLP {
  private intentPatterns: Map<string, RegExp[]> = new Map([
    ['current', [
      /what('s| is) the weather/i,
      /how('s| is) it (outside|today)/i,
      /what('s| is) it like (outside|right now)/i,
      /current conditions?/i,
    ]],
    ['forecast', [
      /what('s| is) the forecast/i,
      /(is it|will it) rain/i,
      /(is it|will it) (be )?sunny/i,
      /(is it|will it) (be )?(hot|cold|warm|cool)/i,
      /(what|when).*tomorrow/i,
      /(what|when).*week/i,
      /next few days/i,
    ]],
    ['comparison', [
      /compare.*with/i,
      /better than/i,
      /worse than/i,
      /difference between/i,
    ]],
    ['recommendation', [
      /should i (wear|bring|take)/i,
      /do i need.*(umbrella|jacket|coat|sunscreen)/i,
      /(good|bad) (day|time) for/i,
      /recommend/i,
    ]],
    ['alert', [
      /any.*warning/i,
      /any.*alert/i,
      /is there.*(storm|rain|snow|heat)/i,
      /severe.*weather/i,
    ]],
    ['activity', [
      /(good|bad) (day|time) for.*(run|jog|hike|bike|picnic)/i,
      /can i.*outside/i,
      /best time for/i,
    ]],
  ]);

  parseQuery(query: string): NLUQuery {
    const intent = this.detectIntent(query);
    const entities = this.extractEntities(query);

    return {
      intent,
      entities,
      originalQuery: query,
    };
  }

  private detectIntent(query: string): NLUQuery['intent'] {
    for (const [intent, patterns] of this.intentPatterns.entries()) {
      for (const pattern of patterns) {
        if (pattern.test(query)) {
          return intent as NLUQuery['intent'];
        }
      }
    }
    return 'current';
  }

  private extractEntities(query: string): NLUQuery['entities'] {
    const entities: NLUQuery['entities'] = {};

    const timePatterns: [RegExp, string][] = [
      [/today/i, 'today'],
      [/tomorrow/i, 'tomorrow'],
      [/this week/i, 'week'],
      [/monday|tuesday|wednesday|thursday|friday|saturday|sunday/i, 'weekday'],
      [/morning/i, 'morning'],
      [/afternoon/i, 'afternoon'],
      [/evening/i, 'evening'],
    ];

    for (const [pattern, value] of timePatterns) {
      if (pattern.test(query)) {
        entities.time = value;
        break;
      }
    }

    return entities;
  }

  generateResponse(query: NLUQuery, insights: WeatherInsight[]): NLUResponse {
    switch (query.intent) {
      case 'current':
        return this.handleCurrentQuery(query, insights);

      case 'forecast':
        return this.handleForecastQuery(query, insights);

      case 'recommendation':
        return this.handleRecommendationQuery(query, insights);

      case 'alert':
        return this.handleAlertQuery(query, insights);

      case 'activity':
        return this.handleActivityQuery(query, insights);

      default:
        return {
          answer: 'I can help you with weather information. What would you like to know?',
          confidence: 0.5,
        };
    }
  }

  private handleCurrentQuery(query: NLUQuery, insights: WeatherInsight[]): NLUResponse {
    const currentInsights = insights.filter(i => i.type === 'forecast' || i.type === 'alert');
    const relevantInsight = currentInsights[0];

    if (relevantInsight) {
      return {
        answer: relevantInsight.description,
        insights: [relevantInsight],
        confidence: relevantInsight.confidence,
      };
    }

    return {
      answer: 'The current weather conditions are available on your dashboard.',
      confidence: 0.8,
    };
  }

  private handleForecastQuery(query: NLUQuery, insights: WeatherInsight[]): NLUResponse {
    const forecastInsights = insights.filter(i =>
      i.type === 'forecast' ||
      i.title.toLowerCase().includes('rain') ||
      i.title.toLowerCase().includes('temperature')
    );

    if (forecastInsights.length > 0) {
      const precipitationInsight = forecastInsights.find(i =>
        i.title.toLowerCase().includes('rain') ||
        i.title.toLowerCase().includes('snow')
      );

      if (precipitationInsight) {
        return {
          answer: precipitationInsight.description,
          insights: [precipitationInsight],
          confidence: precipitationInsight.confidence,
        };
      }
    }

    return {
      answer: 'Check the forecast panel for detailed predictions. Would you like specific information about rain or temperature?',
      confidence: 0.7,
    };
  }

  private handleRecommendationQuery(query: NLUQuery, insights: WeatherInsight[]): NLUResponse {
    const relevantInsights = insights.filter(i =>
      i.type === 'recommendation' ||
      i.type === 'activity'
    );

    if (relevantInsights.length > 0) {
      return {
        answer: relevantInsights.map(i => i.description).join('. '),
        insights: relevantInsights.slice(0, 2),
        confidence: 0.85,
      };
    }

    return {
      answer: 'Based on current conditions, it should be a pleasant day. Check the AI Insights panel for personalized recommendations.',
      confidence: 0.7,
    };
  }

  private handleAlertQuery(query: NLUQuery, insights: WeatherInsight[]): NLUResponse {
    const alertInsights = insights.filter(i => i.type === 'alert');

    if (alertInsights.length > 0) {
      return {
        answer: alertInsights.map(i => i.description).join(' '),
        insights: alertInsights,
        confidence: 0.95,
      };
    }

    return {
      answer: 'No severe weather alerts at this time. Current conditions are safe for normal activities.',
      confidence: 0.9,
    };
  }

  private handleActivityQuery(query: NLUQuery, insights: WeatherInsight[]): NLUResponse {
    const activityInsights = insights.filter(i => i.type === 'activity');

    if (activityInsights.length > 0) {
      return {
        answer: activityInsights[0].description,
        insights: activityInsights.slice(0, 1),
        confidence: activityInsights[0].confidence,
      };
    }

    return {
      answer: 'Weather conditions look suitable for outdoor activities. Enjoy your day!',
      confidence: 0.75,
    };
  }
}

export const weatherNLP = new WeatherNLP();
