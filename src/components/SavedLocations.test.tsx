import { render, screen } from '@testing-library/react';
import type { SavedLocation } from '../types/weather';
import { SavedLocations } from './SavedLocations';

const sampleLocations: SavedLocation[] = [
  {
    id: '51.51--0.13-metric',
    name: 'London',
    country: 'UK',
    latitude: 51.51,
    longitude: -0.13,
    units: 'metric',
    weather: { temp: 14, code: 1, fetchedAt: 1700000000000 },
    status: 'success',
  },
];

describe('SavedLocations', () => {
  it('shows empty state message when list is empty', () => {
    render(
      <SavedLocations
        locations={[]}
        onRemove={vi.fn()}
        onRefreshStart={vi.fn()}
        onRefreshSuccess={vi.fn()}
        onRefreshError={vi.fn()}
      />,
    );

    expect(screen.getByText('No saved locations yet.')).toBeInTheDocument();
  });

  it('renders list of saved locations', () => {
    render(
      <SavedLocations
        locations={sampleLocations}
        onRemove={vi.fn()}
        onRefreshStart={vi.fn()}
        onRefreshSuccess={vi.fn()}
        onRefreshError={vi.fn()}
      />,
    );

    expect(screen.getByRole('heading', { name: 'Saved Locations' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'London, UK' })).toBeInTheDocument();
  });
});
