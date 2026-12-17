import type { Units } from '../types/weather';

interface UnitsToggleProps {
  units: Units;
  onChange: (units: Units) => void;
}

export default function UnitsToggle({ units, onChange }: UnitsToggleProps) {
  return (
    <div>
      <label htmlFor="units" className="units">
        Units
      </label>
      <select id="units" value={units} onChange={(e) => onChange(e.target.value as Units)}>
        <option value="metric">Metric (°C)</option>
        <option value="imperial">Imperial (°F)</option>
      </select>
    </div>
  );
}
