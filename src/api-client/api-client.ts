import Cookies from 'js-cookie';
import { Api } from './api';
import { Auth } from './auth';
import type { ApiClientContext } from './context';
import { Media } from './media';

export interface ApiConfig {
  apiEndpoint: string;
  cdnEndpoint: string;
  /**
   * 인증 쿠키 이름. 환경마다 다르다 (예: 운영 `__Secure-komc_at`, 스테이징 `__Secure-komc-stg_at`).
   * 지정하지 않으면 예전 이름(`access`)을 쓴다.
   */
  accessTokenCookieName?: string;
}

/** 이전에 쓰던 인증 쿠키 이름. 전환 기간에는 새 이름이 없을 때 이 쿠키도 읽고 지운다. */
export const LEGACY_ACCESS_TOKEN_COOKIE_NAME = 'access';

export default class ApiClient {
  readonly auth: Auth;
  readonly api: Api;
  readonly media: Media;

  readonly accessTokenCookieName: string;

  constructor(config: ApiConfig) {
    this.accessTokenCookieName =
      config.accessTokenCookieName || LEGACY_ACCESS_TOKEN_COOKIE_NAME;
    const ctx: ApiClientContext = {
      apiEndpoint: config.apiEndpoint,
      cdnEndpoint: config.cdnEndpoint,
      accessTokenCookieNames: this.accessTokenCookieNames(),
      getToken: () => this.getToken(),
      getBearer: () => this.getBearer(),
    };

    this.auth = new Auth(ctx);
    this.api = new Api(ctx);
    this.media = new Media(ctx);
  }

  /** 읽고 지울 인증 쿠키 이름들. 새 이름이 먼저, 전환 기간에는 예전 이름도 포함한다. */
  accessTokenCookieNames(): string[] {
    return this.accessTokenCookieName === LEGACY_ACCESS_TOKEN_COOKIE_NAME
      ? [LEGACY_ACCESS_TOKEN_COOKIE_NAME]
      : [this.accessTokenCookieName, LEGACY_ACCESS_TOKEN_COOKIE_NAME];
  }

  /**
   * 인증 쿠키의 토큰.
   * @deprecated 브라우저 요청은 `credentials: 'include'`로 쿠키가 자동 전송되므로 토큰을 직접 읽을 필요가 없다.
   * 쿠키가 HttpOnly 로 바뀌면 항상 undefined 를 돌려준다.
   */
  getToken() {
    for (const name of this.accessTokenCookieNames()) {
      const token = Cookies.get(name);
      if (token) return token;
    }
    return undefined;
  }

  /**
   * @deprecated Authorization 헤더 대신 `credentials: 'include'`를 사용한다.
   */
  getBearer() {
    return `Bearer ${this.getToken()}`;
  }
}
