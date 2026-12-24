export default function Page() {
  return (
    <div className="legal">
      <h3>Privacy</h3>
      <p>
        Accounts store a username, email, optional profile details, and the content you upload. Sessions use an
        httpOnly cookie named en_session. You can hide or close your account from Settings.
      </p>
      <p>Passwords are stored with scrypt. This revival does not ship original password hashes or personal emails from the 2014 dump.</p>
    </div>
  );
}
