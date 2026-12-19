const apiOrigin = (
  import.meta.env.VITE_API_BASE_URL || 'https://aivideo-api-jovankaliisa.onrender.com'
).replace(/\/+$/, '');

export function apiUrl(path: string): string {
  return `${apiOrigin}${path.startsWith('/') ? path : `/${path}`}`;
}

export async function readApiJson<T>(response: Response): Promise<T> {
  const contentType = response.headers.get('content-type')?.toLowerCase() ?? '';
  if (!contentType.includes('/json')) {
    throw new Error(
      'The AI API returned a web page instead of JSON. Check that the Render API is deployed and the website is configured with its URL.'
    );
  }
  return (await response.json()) as T;
}
