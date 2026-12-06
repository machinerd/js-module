export interface ApiClientContext {
  readonly apiEndpoint: string;
  readonly cdnEndpoint: string;
  readonly accessTokenCookieNames: string[];
  getToken: () => string | undefined;
  getBearer: () => string;
}
