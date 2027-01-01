import { Box } from '@rebass/grid';
import React, { useEffect, useState } from 'react';

import { Nfc } from '../../api';
import { Button, ButtonVariant, H1 } from '../../shared/Elements';

interface ITrackMealProps {
  nfcId: string;
  meal: string;
  isAutomatic: boolean;
}

/**
 * Records that the holder of an NFC tag received the current meal.
 */
const TrackMeal: React.FC<ITrackMealProps> = ({ nfcId, meal, isAutomatic }) => {
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [result, setResult] = useState<string>('');
  const [isTracked, setIsTracked] = useState<boolean>(false);

  const handleTrack = async () => {
    setIsLoading(true);
    try {
      // The meal may have been changed since the page was loaded, so show the one that was tracked
      const tracked = (await Nfc.trackMeal(nfcId)).data.data.meal;
      setIsTracked(true);
      setResult(`${tracked} tracked.`);
    } catch (e: any) {
      const message = e && e.data && e.data.message;
      setResult(message || 'Something went wrong. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isAutomatic) {
      handleTrack();
    }
  }, []);

  return (
    <Box mb="10px">
      {!isAutomatic && !isTracked && (
        <Button
          type="button"
          variant={ButtonVariant.Primary}
          isLoading={isLoading}
          disabled={isLoading}
          onClick={handleTrack}
        >
          Track {meal}
        </Button>
      )}
      <div role="status">
        {result && <H1 marginLeft="0">{result}</H1>}
        {isAutomatic && !result && <H1 marginLeft="0">Tracking {meal}...</H1>}
      </div>
    </Box>
  );
};

export default TrackMeal;
