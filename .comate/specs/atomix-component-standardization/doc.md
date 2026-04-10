# Atomix Component Standardization

## Requirement Scenario
Replace custom UI implementations with `@shohojdhara/atomix` components to ensure UI consistency and reduce custom code maintenance across the weather application.

## Processing Logic
1. **Phase 1**: Replace custom search input and dropdown with atomix Input and Dropdown components
2. **Phase 2**: Replace custom Loader with atomix Spinner component
3. **Phase 3**: Standardize list items in SavedLocations with atomix ListItem pattern
4. **Phase 4**: Update CurrentConditions metrics with consistent card patterns

## Architecture and Technical Approach
- Maintain existing functionality while replacing UI elements
- Preserve accessibility features and ARIA attributes
- Use atomix's built-in variants and states for better UX consistency
- Keep custom business logic intact while standardizing UI layer

## Affected Files (Type of Modification)
1. **High Priority**:
   - `/src/components/molecules/Header.tsx` - Replace custom input and dropdown
   - `/src/components/atoms/Loader.tsx` - Replace custom spinner with atomix component

2. **Medium Priority**: 
   - `/src/components/organisms/SavedLocations.tsx` - Standardize list item interactions
   - `/src/components/organisms/CurrentConditions.tsx` - Standardize metric cards

## Implementation Details

### Header Component Refactoring
**Current**: Manual `<input>` and `<ul>`/`<li>` structure
**Target**: Use `atomix.Input` for search and `atomix.Dropdown` for search results
**Accessibility**: Preserve keyboard navigation and ARIA attributes

### Loader Component Refactoring  
**Current**: Custom CSS spinner with inline styles
**Target**: Use `atomix.Spinner` component with proper size variants
**Benefits**: Consistent animation timing and accessibility

### SavedLocations Refactoring
**Current**: Manual buttons within `List.Item`
**Target**: Use proper atomix interactive list items
**Benefits**: Built-in hover/focus states and accessibility

### CurrentConditions Refactoring
**Current**: Custom div-based metric cards
**Target**: Use consistent card variants from atomix
**Benefits**: Unified visual hierarchy and interaction patterns

## Boundary Conditions and Exception Handling
- Ensure backward compatibility with existing props and API calls
- Maintain existing event handlers and state management
- Preserve custom weather-specific styling where appropriate
- Handle edge cases where atomix components may have different behaviors

## Data Flow Paths
- Search functionality: User input → state update → location search → results display
- Loading states: Component mounting → API call → loading state → data display
- List interactions: Click handlers → state updates → re-renders

## Expected Outcomes
- Consistent UI/UX across all components
- Reduced custom CSS maintenance
- Better accessibility support
- Improved developer experience with standardized patterns
- Faster future feature development with reusable components