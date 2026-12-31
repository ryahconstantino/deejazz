package io.github.ryahconstantino.deejazz.ui;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;

/** Opens Deezer account creation in the system browser instead of legacy in-app sign-up. */
public final class ExternalSignUp {
    public static final String SIGN_UP_URL = "https://account.deezer.com/signup/";

    private ExternalSignUp() {}

    public static boolean open(Context context) {
        if (context == null) return false;
        Intent intent = new Intent(Intent.ACTION_VIEW, Uri.parse(SIGN_UP_URL));
        intent.addCategory(Intent.CATEGORY_BROWSABLE);
        if (!(context instanceof Activity)) {
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        }
        try {
            context.startActivity(intent);
            return true;
        } catch (ActivityNotFoundException ignored) {
            return false;
        }
    }
}
