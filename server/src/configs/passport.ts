import passport from 'passport'
import { Strategy as GoogleStrategy } from 'passport-google-oauth20'
import ENV from './ENV'
import User from '@/modules/user/user.model'

passport.use(
  new GoogleStrategy(
    {
      clientID: ENV.GOOGLE_CLIENT_ID ?? '',
      clientSecret: ENV.GOOGLE_CLIENT_SECRET ?? '',
      callbackURL: ENV.GOOGLE_CALLBACK_URL ?? 'http://localhost:5000/api/auth/google/callback',
    },
    async (_accessToken, _refreshToken, profile, done) => {
      try {
        let user = await User.findOne({ googleId: profile.id })

        if (user) {
          user.lastLogin = new Date()
          await user.save()
          return done(null, user)
        }

        user = await User.create({
          googleId: profile.id,
          name: profile.displayName,
          email: profile.emails?.[0]?.value,
          avatar: profile.photos?.[0]?.value,
          isVerified: true,
          joinedAt: new Date(),
        })

        return done(null, user)
      } catch (err) {
        return done(err as Error, undefined)
      }
    },
  ),
)

passport.serializeUser((user: any, done) => done(null, user.id))
passport.deserializeUser(async (id, done) => {
  try {
    const user = await User.findById(id)
    done(null, user)
  } catch (err) {
    done(err, null)
  }
})

export default passport
