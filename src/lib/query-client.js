import { QueryClient } from '@tanstack/react-query';

function shouldRetry(failureCount, error) {
	const status = error?.response?.status || error?.status;
	if (status && status >= 400 && status < 500) return false;
	return failureCount < 2;
}

export const queryClientInstance = new QueryClient({
	defaultOptions: {
		queries: {
			refetchOnWindowFocus: false,
			refetchOnMount: false,
			retry: shouldRetry,
			retryDelay: attempt => Math.min(1000 * 2 ** attempt, 8000),
			staleTime: 5 * 60 * 1000,
			gcTime: 5 * 60 * 1000,
			structuralSharing: true,
		},
		mutations: {
			retry: false,
		},
	},
});