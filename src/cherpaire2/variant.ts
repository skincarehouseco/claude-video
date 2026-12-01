import {createContext, useContext} from 'react';

/** 'v3' = V2 with the 4–6 s section replaced by the V1 double-cleanse infographic. */
export type Variant = 'v2' | 'v3';
export const VariantContext = createContext<Variant>('v2');
export const useIsV3 = () => useContext(VariantContext) === 'v3';
