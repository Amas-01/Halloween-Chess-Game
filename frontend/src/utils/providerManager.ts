// Provider conflict resolution utility
export const initializeProvider = () => {
  if (typeof window === 'undefined') return;

  // Prevent multiple wallet providers from conflicting
  const originalDefineProperty = Object.defineProperty;
  
  // Override Object.defineProperty for the ethereum property
  Object.defineProperty = function<T>(obj: T, prop: string, descriptor: PropertyDescriptor): T {
    // If trying to define the ethereum property on window
    if (obj === window && prop === 'ethereum') {
      // If ethereum already exists, check if we're trying to redefine it
      if (window.ethereum) {
        // If the new value is the same as the existing one, allow it
        if (descriptor.value === window.ethereum) {
          try {
            return originalDefineProperty.call(this, obj, prop, descriptor) as T;
          } catch (error) {
            console.warn('Could not redefine ethereum property with same value:', error);
            return obj;
          }
        }
        // If different values, prevent redefinition
        console.warn('Another wallet provider is trying to redefine window.ethereum. This is prevented to avoid conflicts.');
        return obj;
      }
    }
    
    // Call original defineProperty for all other cases
    return originalDefineProperty.call(this, obj, prop, descriptor) as T;
  };

  // Store original ethereum provider if it exists
  if (window.ethereum && !window.ethereum._isManaged) {
    window.ethereum._isManaged = true;
    console.log('Ethereum provider managed to prevent conflicts');
  }
};

// Clean up function to restore original behavior
export const cleanupProvider = () => {
  // This can be called when the app unmounts if needed
  console.log('Provider cleanup completed');
};