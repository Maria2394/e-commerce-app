import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import { Strategy as FacebookStrategy } from 'passport-facebook';
import pool from '../middleware/db.js';

async function findOrCreateSocialUser(provider, providerUserId, name, email) {
    // Has this provider account logged in before?
    const linkedAccount = await pool.query(
        `SELECT users.*
         FROM users
         JOIN user_auth_providers
         ON users.id = user_auth_providers.user_id
         WHERE user_auth_providers.provider = $1
         AND user_auth_providers.provider_user_id = $2`,
        [provider, providerUserId]
    );

    if (linkedAccount.rows.length > 0) {
        return linkedAccount.rows[0];
    }

    // This example requires an email address.
    if (!email) {
        throw new Error('Your provider did not supply an email address.');
    }

    // Don't silently link an existing account.
    const existingUser = await pool.query(
        'SELECT id FROM users WHERE email = $1',
        [email]
    );

    if (existingUser.rows.length > 0) {
        throw new Error(
            'An account with this email already exists. Sign in and link your social account.'
        );
    }

    const result = await pool.query(
        `INSERT INTO users (name, email, password)
         VALUES ($1, $2, NULL)
         RETURNING *`,
        [name, email]
    );

    const user = result.rows[0];

    await pool.query(
        `INSERT INTO user_auth_providers
         (user_id, provider, provider_user_id)
         VALUES ($1, $2, $3)`,
        [user.id, provider, providerUserId]
    );

    return user;
}

// GOOGLE
passport.use(
    new GoogleStrategy(
        {
            clientID: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
            callbackURL: process.env.GOOGLE_CALLBACK_URL,
            state: true
        },
        async (accessToken, refreshToken, profile, done) => {
            try {
                const email = profile.emails?.[0]?.value;

                if (profile._json.email_verified !== true) {
                    return done(null, false);
                }

                const user = await findOrCreateSocialUser(
                    'google',
                    profile.id,
                    profile.displayName,
                    email
                );

                done(null, user);
            } catch (error) {
                done(error);
            }
        }
    )
);

// FACEBOOK
passport.use(
    new FacebookStrategy(
        {
            clientID: process.env.FACEBOOK_APP_ID,
            clientSecret: process.env.FACEBOOK_APP_SECRET,
            callbackURL: process.env.FACEBOOK_CALLBACK_URL,
            profileFields: ['id', 'displayName', 'emails'],
            state: true
        },
        async (accessToken, refreshToken, profile, done) => {
            try {
                const email = profile.emails?.[0]?.value;

                const user = await findOrCreateSocialUser(
                    'facebook',
                    profile.id,
                    profile.displayName,
                    email
                );

                done(null, user);
            } catch (error) {
                done(error);
            }
        }
    )
);

export default passport;