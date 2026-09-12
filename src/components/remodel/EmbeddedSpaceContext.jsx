import { createContext, useContext } from 'react';
export const EmbeddedSpaceContext = createContext(false);
export const useEmbeddedSpace = () => useContext(EmbeddedSpaceContext);
export default EmbeddedSpaceContext;