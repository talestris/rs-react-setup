import { useState } from 'react';

export function ErrorTrigger() {
  const [shouldThrow, setShouldThrow] = useState(false);

  if (shouldThrow) {
    throw new Error('Test error triggered by user');
  }

  return (
    <button type="button" onClick={() => setShouldThrow(true)}>
      Trigger Error
    </button>
  );
}
