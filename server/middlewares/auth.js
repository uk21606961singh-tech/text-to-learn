import { auth as jwt } from 'express-oauth2-jwt-bearer';
const { AUTH0_ISSUER: issuerBaseURL, AUTH0_AUDIENCE: audience } = process.env;
// Without Auth0 settings everyone shares a "guest" account (local demo only).
export const auth = issuerBaseURL && audience ? jwt({ issuerBaseURL, audience }) : (req, res, next) => next();
export const userId = (req) => req.auth?.payload.sub || 'guest';
