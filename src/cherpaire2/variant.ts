import {createContext, useContext} from 'react';

/**
 * 'v3' = V2 with the 4–6 s section replaced by the V1 double-cleanse infographic.
 * 'v4' = V3 + meme image pop-ups.
 */
export type Variant = 'v2' | 'v3' | 'v4';
export const VariantContext = createContext<Variant>('v2');
export const useIsV3 = () => useContext(VariantContext) !== 'v2';
export const useHasMemes = () => useContext(VariantContext) === 'v4';
