import { LogOut, Mail, X } from "lucide-react";
import { FormEvent, useState } from "react";
import { useListItStore } from "../store/listItStore";

export const AuthPanel = ({ onClose }: { onClose: () => void }) => {
  const { profile, signIn, signOut } = useListItStore();
  const [email, setEmail] = useState(profile.email ?? "");
  const [password, setPassword] = useState("");

  const submit = (event: FormEvent) => {
    event.preventDefault();
    signIn(email);
    onClose();
  };

  return (
    <div className="modal-backdrop" role="presentation">
      <section className="modal-panel compact" role="dialog" aria-modal="true" aria-label="Account">
        <div className="modal-head">
          <div>
            <p>Account</p>
            <h2>{profile.mode === "guest" ? "Upgrade from guest" : "Signed in"}</h2>
          </div>
          <button className="icon-button" title="Close" onClick={onClose}>
            <X aria-hidden="true" />
          </button>
        </div>
        {profile.mode === "guest" ? (
          <form className="form-grid" onSubmit={submit}>
            <label>
              Email
              <input required type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" />
            </label>
            <label>
              Password
              <input required minLength={8} type="password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="8+ characters" />
            </label>
            <button className="primary-action full" type="submit">
              <Mail aria-hidden="true" /> Create account
            </button>
            <button className="secondary full" type="button" onClick={() => signIn("google-user@listit.local")}>
              Continue with Google
            </button>
          </form>
        ) : (
          <div className="empty-state">
            <p>{profile.email}</p>
            <button className="secondary full" onClick={() => signOut()}>
              <LogOut aria-hidden="true" /> Sign out
            </button>
          </div>
        )}
      </section>
    </div>
  );
};
