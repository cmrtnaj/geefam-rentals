import { useAdminAuth } from '@/state/useAdminAuth';

export function LoginForm() {
  const { signedIn, password, setPassword, loginMessage, signIn } = useAdminAuth();
  return (
    <div id="login" hidden={signedIn}>
      <form
        className="login"
        id="lf"
        onSubmit={(e) => {
          e.preventDefault();
          void signIn();
        }}
      >
        <h3>GeeFam Admin</h3>
        <div className="field">
          <label htmlFor="pw">Admin password</label>
          <input
            id="pw"
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>
        <p className="form-error" id="le">
          {loginMessage}
        </p>
        <button className="btn btn-primary" style={{ width: '100%' }}>
          Sign in
        </button>
      </form>
    </div>
  );
}
