import type { ApiClientContext } from './context';

export class Auth {
  constructor(protected readonly ctx: ApiClientContext) {}

  async login<T>(email: string, password: string) {
    const url = `${this.ctx.apiEndpoint}/auth/login`;
    const res = await fetch(url, {
      method: 'POST',
      body: JSON.stringify({ email, password }),
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
    });
    const data = await res.json();
    return data as { ok: boolean; errors: Array<{ name: T; message: string }> };
  }

  /**
   * 로그아웃. 인증 쿠키는 HttpOnly 라 서버(/auth/logout)가 지운다. 그 뒤 path 로 이동한다.
   * @param domain 쓰지 않는다. 예전 호출(`logout('/', '.komachine.com')`)과 맞추려고 남겨 둔다.
   */
  async logout(path = '/', domain?: string) {
    void domain;
    try {
      await fetch(`${this.ctx.apiEndpoint}/auth/logout`, {
        method: 'POST',
        credentials: 'include',
      });
    } catch {
      // 네트워크 오류여도 이동한다.
    }

    window.location.href = path;
  }

  async accessLog() {
    const res = await fetch(`${this.ctx.apiEndpoint}/access-log`, {
      credentials: 'include',
    });
    throwIfUnauthorized(res);
  }

  async me() {
    const res = await fetch(`${this.ctx.apiEndpoint}/me`, {
      credentials: 'include',
    });
    throwIfUnauthorized(res);
    return await res.json();
  }

  async hasPermission(obj: string, act: string) {
    const res = await fetch(`${this.ctx.apiEndpoint}/has-permission`, {
      headers: {
        'x-rbac-obj': obj,
        'x-rbac-act': act,
      },
      credentials: 'include',
    });
    throwIfUnauthorized(res);
    return await res.json();
  }
}

/**
 * 인증 쿠키는 credentials: 'include' 로 자동 전송된다.
 * 서버가 비로그인으로 판단하면(401/403) 이전과 같은 '로그인 필요' 오류를 낸다.
 */
function throwIfUnauthorized(res: Response) {
  if (res.status === 401 || res.status === 403) {
    throw new Error('로그인 필요');
  }
  if (!res.ok) {
    throw new Error('인증에러');
  }
}
