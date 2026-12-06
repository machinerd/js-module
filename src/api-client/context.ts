export interface ApiClientContext {
  readonly apiEndpoint: string;
  readonly cdnEndpoint: string;
  readonly authCookieNames: string[];
  getToken: () => string | undefined;
  getBearer: () => string;
}
