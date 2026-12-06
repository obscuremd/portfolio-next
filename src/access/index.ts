import type { Access } from "payload";

export const anyone: Access = () => true;

export const authenticated: Access = ({ req }) => Boolean(req.user);

/** Logged-in editors see drafts; everyone else only sees published docs. */
export const authenticatedOrPublished: Access = ({ req }) => {
  if (req.user) return true;
  return { _status: { equals: "published" } };
};
