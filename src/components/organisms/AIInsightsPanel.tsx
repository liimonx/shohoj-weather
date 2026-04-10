import { Card, Button, List, Icon } from '@shohojdhara/atomix';

interface AIInsight {
  id: string;
  type: 'recommendation' | 'alert' | 'forecast' | 'health' | 'activity';
  title: string;
  description: string;
  confidence: number;
  action?: {
    label: string;
    url?: string;
    handler?: () => void;
  };
}

interface AIInsightsPanelProps {
  insights: AIInsight[];
}

const insightIcons: Record<AIInsight['type'], any> = {
  recommendation: 'Lightbulb',
  alert: 'Warning',
  forecast: 'MagicWand',
  health: 'Heartbeat',
  activity: 'Target',
};

export function AIInsightsPanel({ insights }: AIInsightsPanelProps) {
  if (!insights || insights.length === 0) {
    return null;
  }

  return (
    <Card glass className="u-flex u-flex-column u-gap-3 u-p-4 u-w-100" as="section" aria-labelledby="ai-insights-title">
      <h2 id="ai-insights-title" className="u-fs-lg u-font-bold u-m-0 u-flex u-items-center u-gap-2">
        <Icon name="Robot" size={24} className="u-text-primary" /> AI Weather Insights
      </h2>
      <List className="u-flex u-flex-column u-gap-3">
        {insights.map((insight) => (
          <List.Item
            key={insight.id}
            className="u-flex u-flex-column u-gap-2 u-p-4 u-rounded-lg u-bg-surface-subtle u-border-solid u-border u-border-secondary-subtle u-transition-all hover:u-shadow-lg"
          >
            <div className="u-flex u-items-center u-gap-2">
              <Icon name={insightIcons[insight.type]} size={20} className="u-text-primary" />
              <h3 className="u-fs-base u-font-bold u-m-0" style={{ flex: 1 }}>{insight.title}</h3>
              <span
                className="u-fs-xs u-font-bold u-text-primary u-bg-primary-subtle u-rounded u-px-2 u-py-1"
                aria-label={`${Math.round(insight.confidence * 100)} percent confidence`}
                title={`${Math.round(insight.confidence * 100)}% confidence`}
              >
                {Math.round(insight.confidence * 100)}%
              </span>
            </div>
            <p className="u-fs-sm u-opacity-75 u-m-0">{insight.description}</p>
            {insight.action && (
              <Button
                variant="outline"
                size="sm"
                className="u-self-start u-mt-1"
                onClick={insight.action.handler}
                aria-label={`${insight.action.label}: ${insight.title}`}
              >
                {insight.action.label}
              </Button>
            )}
          </List.Item>
        ))}
      </List>
    </Card>
  );
}
