export interface UserPreferences {
  temperatureUnit: 'celsius' | 'fahrenheit';
  windSpeedUnit: 'kmh' | 'mph' | 'ms';
  favoriteLocations: string[];
  defaultLocation: string;
  notificationsEnabled: boolean;
  alertTypes: string[];
  interests: ('outdoor' | 'health' | 'agriculture' | 'sports' | 'travel')[];
  sensitivity: {
    uv: 'low' | 'medium' | 'high';
    temperature: 'low' | 'medium' | 'high';
    precipitation: 'low' | 'medium' | 'high';
    wind: 'low' | 'medium' | 'high';
  };
}

export interface UserProfile {
  id: string;
  preferences: UserPreferences;
  locationHistory: Array<{
    location: string;
    timestamp: string;
  }>;
  viewedLocations: string[];
  lastUpdated: string;
}

export class UserProfileManager {
  private profile: UserProfile;
  private storageKey = 'shohoj_weather_user_profile';

  constructor() {
    this.profile = this.loadProfile();
  }

  private getDefaultPreferences(): UserPreferences {
    return {
      temperatureUnit: 'celsius',
      windSpeedUnit: 'kmh',
      favoriteLocations: [],
      defaultLocation: 'London',
      notificationsEnabled: true,
      alertTypes: ['severe', 'extreme'],
      interests: ['outdoor'],
      sensitivity: {
        uv: 'medium',
        temperature: 'medium',
        precipitation: 'medium',
        wind: 'medium',
      },
    };
  }

  private getDefaultProfile(): UserProfile {
    return {
      id: this.generateId(),
      preferences: this.getDefaultPreferences(),
      locationHistory: [],
      viewedLocations: [],
      lastUpdated: new Date().toISOString(),
    };
  }

  private generateId(): string {
    return `user_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
  }

  private loadProfile(): UserProfile {
    try {
      const stored = localStorage.getItem(this.storageKey);
      if (stored) {
        return JSON.parse(stored) as UserProfile;
      }
    } catch {
      console.warn('Failed to load user profile from storage');
    }
    return this.getDefaultProfile();
  }

  private saveProfile(): void {
    try {
      this.profile.lastUpdated = new Date().toISOString();
      localStorage.setItem(this.storageKey, JSON.stringify(this.profile));
    } catch {
      console.warn('Failed to save user profile to storage');
    }
  }

  getProfile(): UserProfile {
    return { ...this.profile };
  }

  updatePreferences(updates: Partial<UserPreferences>): void {
    this.profile.preferences = {
      ...this.profile.preferences,
      ...updates,
    };
    this.saveProfile();
  }

  addFavoriteLocation(location: string): void {
    if (!this.profile.preferences.favoriteLocations.includes(location)) {
      this.profile.preferences.favoriteLocations.push(location);
      this.saveProfile();
    }
  }

  removeFavoriteLocation(location: string): void {
    this.profile.preferences.favoriteLocations = this.profile.preferences.favoriteLocations.filter(
      loc => loc !== location
    );
    this.saveProfile();
  }

  recordLocationView(location: string): void {
    const existing = this.profile.locationHistory.findIndex(
      entry => entry.location.toLowerCase() === location.toLowerCase()
    );

    if (existing >= 0) {
      this.profile.locationHistory[existing].timestamp = new Date().toISOString();
    } else {
      this.profile.locationHistory.push({
        location,
        timestamp: new Date().toISOString(),
      });
    }

    if (!this.profile.viewedLocations.includes(location)) {
      this.profile.viewedLocations.push(location);
    }

    this.saveProfile();
  }

  getMostViewedLocation(): string | null {
    if (this.profile.locationHistory.length === 0) {
      return null;
    }

    const sorted = [...this.profile.locationHistory].sort(
      (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );

    return sorted[0].location;
  }

  resetProfile(): void {
    this.profile = this.getDefaultProfile();
    this.saveProfile();
  }
}

export const userProfileManager = new UserProfileManager();
