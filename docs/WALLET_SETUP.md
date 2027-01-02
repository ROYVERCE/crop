# Wallet setup (Fuji testnet)

## 1. Referrals table
Supabase → SQL Editor → run `supabase/migrations/0007_referrals.sql`.

## 2. Confirmation emails
Supabase's built-in sender only mails your project team's addresses and is limited to about 2 an hour.
Use your own SMTP. Without a custom domain, a Gmail account works for testing:

1. Google Account → Security → turn on 2-Step Verification → create an **App password**.
2. Supabase → Authentication → Emails → SMTP Settings → Enable custom SMTP.
3. Host `smtp.gmail.com`, port `465`, username = your Gmail, password = the app password,
   sender email = the same Gmail, sender name `CROP`.
4. Authentication → URL Configuration: Site URL = your site; add `https://YOUR_SITE/auth/callback**`
   to Redirect URLs.
5. Create an account with an address that is not on your Supabase team and check it arrives.

If the Auth logs show `535 5.7.8 Username and Password not accepted`, Gmail refused the password:
use the 16-character App password (not your normal password) and the full Gmail address as username.
Test with an address that has no CROP account yet.

Keep the app password in Supabase only. Never commit it.

## 3. Conversion pool
`CROPConvert` pays from its own balance: 1 USDC needs 2,500 cTZS in the pool.

    RPC=https://api.avax-test.network/ext/bc/C/rpc
    CTZS=0x0357d6052749457223700028b0870908865AAd10
    POOL=0xC36915509a63Cd9986496574537c4Bd92e5103DE
    cast call $CTZS "balanceOf(address)(uint256)" $POOL --rpc-url $RPC
    # Owner of the cTZS test token only. Adds 1,000,000 test cTZS (6 decimals):
    cast send $CTZS "mint(address,uint256)" $POOL 1000000000000 --rpc-url $RPC --account crop-test

The converting wallet also needs a little test AVAX for gas.
