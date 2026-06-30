import jwt from "jsonwebtoken";

export const createSession = async (email: string) => {
  const secret = process.env.JWT_SECRET ?? "local-development-secret";
  const token = jwt.sign({ sub: email, email }, secret, { expiresIn: "7d" });
  return { token, user: { email } };
};
