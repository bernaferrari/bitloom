export class CollaborationAuthError extends Error {
  constructor(
    readonly code:
      | "credential_invalid"
      | "credential_expired"
      | "invite_expired"
      | "invite_revoked"
      | "membership_missing"
      | "membership_revoked"
      | "room_mismatch"
      | "permission_denied"
      | "rate_limited"
      | "room_full",
  ) {
    super(code);
    this.name = "CollaborationAuthError";
  }
}

export class AuthorizationChangedCloseError extends Error {
  readonly code = 1012;
  readonly reason = "authorization_changed";

  constructor() {
    super("authorization_changed");
    this.name = "AuthorizationChangedCloseError";
  }
}
