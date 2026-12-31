package io.github.ryahconstantino.deejazz.ui;

import android.app.Activity;
import android.content.Context;
import android.content.ContextWrapper;
import android.view.View;

/** Wires the logged-in home search button to the bottom Search tab. */
public final class HomeSearch {
    private static final int BOTTOM_NAVIGATION = 0x7f0a00d2;
    private static final int SEARCH_TAB_ID = 4;
    private static final String SEARCH_ID_NAME = "deejazz_home_search";

    private HomeSearch() {}

    public static void bind(View root) {
        if (root == null) return;
        try {
            int searchId = root.getResources().getIdentifier(
                SEARCH_ID_NAME, "id", root.getContext().getPackageName());
            if (searchId == 0) return;
            View search = root.findViewById(searchId);
            if (search == null) return;
            if (Boolean.TRUE.equals(search.getTag())) return;
            search.setTag(Boolean.TRUE);
            search.setOnClickListener(new View.OnClickListener() {
                @Override public void onClick(View view) {
                    openSearch(view);
                }
            });
        } catch (Throwable ignored) {}
    }

    static boolean openSearch(View from) {
        try {
            View navigation = findBottomNavigation(from);
            if (navigation == null) return false;
            navigation.getClass().getMethod("setSelectedItemId", int.class)
                .invoke(navigation, SEARCH_TAB_ID);
            return true;
        } catch (Throwable ignored) {
            return false;
        }
    }

    private static View findBottomNavigation(View from) {
        Activity activity = activityOf(from.getContext());
        if (activity != null) {
            View found = activity.findViewById(BOTTOM_NAVIGATION);
            if (found != null) return found;
        }
        View root = from.getRootView();
        return root == null ? null : root.findViewById(BOTTOM_NAVIGATION);
    }

    private static Activity activityOf(Context context) {
        while (context instanceof ContextWrapper) {
            if (context instanceof Activity) return (Activity) context;
            context = ((ContextWrapper) context).getBaseContext();
        }
        return null;
    }
}
