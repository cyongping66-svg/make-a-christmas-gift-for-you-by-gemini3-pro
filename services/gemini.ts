
// Service layer cleaned for v2.0
// Currently no external API calls required for the Memory/Guestbook features
// as they are using local persistence for this demo.

export const formatDate = (timestamp: number): string => {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  }).format(new Date(timestamp));
};
