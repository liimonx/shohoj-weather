import { EdgePanel, List, Button, Icon, Card } from '@shohojdhara/atomix';

interface SavedLocationsProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  locations: string[];
  onSelect: (location: string) => void;
  onRemove: (location: string) => void;
  onAdd: (location: string) => void;
  currentLocation: string;
  currentUnit: 'celsius' | 'fahrenheit';
  onUnitChange: (unit: 'celsius' | 'fahrenheit') => void;
}

export function SavedLocations({
  isOpen,
  onOpenChange,
  locations,
  onSelect,
  onRemove,
  onAdd,
  currentLocation,
  currentUnit,
  onUnitChange
}: SavedLocationsProps) {
  const isCurrentlySaved = locations.includes(currentLocation);

  return (
    <EdgePanel 
      isOpen={isOpen} 
      onOpenChange={onOpenChange} 
      position="end"
      glass
      title="Saved Locations"
    >
      <EdgePanel.Header>
        <div className="u-flex u-items-center u-justify-between u-w-100">
          <h3 className="u-fs-lg u-font-bold u-m-0">Saved Locations</h3>
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={() => onOpenChange(false)}
            aria-label="Close panel"
          >
            <Icon name="X" size={20} />
          </Button>
        </div>
      </EdgePanel.Header>

      <EdgePanel.Body>
        <div className="u-flex u-flex-column u-gap-4 u-py-4">
          <Card glass className="u-p-3 u-border u-border-primary-subtle">
            <div className="u-flex u-items-center u-justify-between">
              <div>
                <p className="u-fs-xs u-opacity-50 u-m-0">Current Location</p>
                <p className="u-fs-base u-font-bold u-m-0">{currentLocation}</p>
              </div>
              <Button 
                size="sm" 
                variant={isCurrentlySaved ? "outline" : "primary"}
                onClick={() => isCurrentlySaved ? onRemove(currentLocation) : onAdd(currentLocation)}
              >
                <Icon name={isCurrentlySaved ? "Trash" : "Plus"} size={16} className="u-me-1" />
                {isCurrentlySaved ? "Remove" : "Save"}
              </Button>
            </div>
          </Card>

          <div className="u-flex u-flex-column u-gap-2">
            <h4 className="u-fs-sm u-font-bold u-opacity-50 u-ms-1">Your List</h4>
            {locations.length === 0 ? (
              <p className="u-fs-sm u-opacity-50 u-text-center u-py-8">No saved locations yet.</p>
            ) : (
              <List variant="default" className="u-flex u-flex-column u-gap-2">
                {locations.map((loc) => (
                  <List.Item 
                    key={loc}
                    onClick={() => onSelect(loc)}
                    className={`u-flex u-items-center u-justify-between u-p-3 u-rounded-lg u-transition-all ${loc === currentLocation ? 'u-border-solid u-border-primary u-bg-primary-subtle' : 'u-bg-surface-subtle u-border-secondary-subtle hover:u-bg-primary-subtle'}`}
                    style={{ cursor: 'pointer' }}
                  >
                    <div className="u-flex u-items-center u-gap-3 u-flex-1">
                      <Icon name="MapPin" size={18} className="u-text-primary" />
                      <span className="u-text-primary u-font-bold">{loc}</span>
                    </div>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      onClick={(e: React.MouseEvent) => {
                        e.stopPropagation();
                        onRemove(loc);
                      }}
                      className="u-text-error hover:u-bg-error-subtle u-p-1"
                      aria-label={`Remove ${loc} from saved locations`}
                    >
                      <Icon name="Trash" size={18} />
                    </Button>
                  </List.Item>
                ))}
              </List>
            )}
          </div>
        </div>
      </EdgePanel.Body>

      <EdgePanel.Footer>
        <div className="u-flex u-flex-column u-gap-3 u-w-100">
          <div className="u-flex u-items-center u-justify-between u-w-100">
            <span className="u-fs-sm u-font-bold">Temperature Unit</span>
            <div className="u-flex u-bg-surface-subtle u-rounded u-p-1">
              <Button 
                variant={currentUnit === 'celsius' ? 'primary' : 'ghost'} 
                size="sm" 
                className="u-px-3"
                onClick={() => onUnitChange('celsius')}
              >
                °C
              </Button>
              <Button 
                variant={currentUnit === 'fahrenheit' ? 'primary' : 'ghost'} 
                size="sm" 
                className="u-px-3"
                onClick={() => onUnitChange('fahrenheit')}
              >
                °F
              </Button>
            </div>
          </div>
          <p className="u-fs-xs u-opacity-50 u-text-center">
            Saved locations are stored locally on this device.
          </p>
        </div>
      </EdgePanel.Footer>
    </EdgePanel>
  );
}
