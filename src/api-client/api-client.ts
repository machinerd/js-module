import { Api } from './api';
import { Auth } from './auth';
import type { ApiClientContext } from './context';
import { Media } from './media';

export interface ApiConfig {
  apiEndpoint: string;
  cdnEndpoint: string;
}

/**
 * 인증은 HttpOnly 쿠키로 한다. 브라우저 요청은 `credentials: 'include'`로 쿠키를 보내고,
 * JS 에서는 쿠키를 읽거나 지우지 않는다.
 */
export default class ApiClient {
  readonly auth: Auth;
  readonly api: Api;
  readonly media: Media;

  constructor(config: ApiConfig) {
    const ctx: ApiClientContext = {
      apiEndpoint: config.apiEndpoint,
      cdnEndpoint: config.cdnEndpoint,
    };

    this.auth = new Auth(ctx);
    this.api = new Api(ctx);
    this.media = new Media(ctx);
  }
}
