import { UserWithProfile } from "@/modules/users/users.repository";

export class BaseStrategy {
  success!: (user: unknown) => void;
  error!: (error: Error) => void;
  validate(..._args: unknown[]): unknown {
    return undefined;
  }
}

export class NextAuthPassportStrategy {
  success!: (user: UserWithProfile) => void;
  error!: (error: Error) => void;
  validate(..._args: unknown[]): unknown {
    return undefined;
  }
}
