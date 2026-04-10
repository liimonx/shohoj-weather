import { InsightGenerator, type InsightContext } from './insights/InsightGenerator';
import { userProfileManager, type UserProfile } from './personalization/UserProfile';

export interface WeatherInsight {
  id: string;
  type: 'recommendation' | 'alert' | 'forecast' | 'health' | 'activity';
  title: string;
  description: string;
  confidence: number;
  priority: 'low' | 'medium' | 'high';
}

export class AIWeatherService {
  private insightGenerator: InsightGenerator;
  private userProfile: UserProfile;

  constructor() {
    this.insightGenerator = new InsightGenerator();
    this.userProfile = userProfileManager.getProfile();
  }

  generateInsights(context: InsightContext): WeatherInsight[] {
    this.userProfile = userProfileManager.getProfile();

    const rawInsights = this.insightGenerator.generateInsights(context);

    const filteredInsights = this.filterByPreferences(rawInsights);

    const adjustedInsights = this.adjustBySensitivity(filteredInsights, context);

    return adjustedInsights;
  }

  private filterByPreferences(insights: Array<ReturnType<InsightGenerator['generateInsights']>[0]>): typeof insights {
    return insights.filter(insight => {
      if (insight.type === 'alert' && this.userProfile.preferences.alertTypes.includes(insight.type)) {
        return true;
      }

      if (insight.type === 'activity') {
        return this.userProfile.preferences.interests.includes('outdoor');
      }

      return true;
    });
  }

  private adjustBySensitivity(
    insights: Array<ReturnType<InsightGenerator['generateInsights']>[0]>,
    context: InsightContext
  ): WeatherInsight[] {
    return insights.map(insight => {
      let adjustedInsight = { ...insight };

      if (insight.type === 'health' && insight.title.toLowerCase().includes('uv')) {
        const sensitivityMap = { low: 8, medium: 6, high: 3 };
        const threshold = sensitivityMap[this.userProfile.preferences.sensitivity.uv];

        if (context.uvIndex >= threshold) {
          adjustedInsight.priority = 'high';
        }
      }

      if (insight.type === 'alert' && insight.title.toLowerCase().includes('temperature')) {
        const tempDiff = Math.abs(context.temperature - 20);
        const sensitivityMap = { low: 20, medium: 15, high: 10 };
        const threshold = sensitivityMap[this.userProfile.preferences.sensitivity.temperature];

        if (tempDiff > threshold) {
          adjustedInsight.priority = 'high';
        }
      }

      return adjustedInsight;
    });
  }

  getRecommendedLocations(): string[] {
    const profile = userProfileManager.getProfile();
    const recentLocations = profile.locationHistory
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .slice(0, 5)
      .map(entry => entry.location);

    return [
      ...profile.preferences.favoriteLocations,
      ...recentLocations,
    ].filter((loc, index, self) => self.indexOf(loc) === index);
  }

  refreshProfile(): void {
    this.userProfile = userProfileManager.getProfile();
  }
}

export const aiWeatherService = new AIWeatherService();
