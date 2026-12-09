export const baseRate = (merchandise: number) => merchandise >= 5000 ? 0 : 600;
export const remoteRate = (area: 'standard' | 'remote') => area === 'remote' ? 400 : 0;
