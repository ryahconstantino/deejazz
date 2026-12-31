package io.github.ryahconstantino.deejazz.ui;

import android.content.Context;
import android.graphics.Color;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.widget.LinearLayout;
import android.widget.TextView;

/** Native six-card Search genre preview; navigation stays with Search. */
public final class GenreCards {
    public interface Source {
        int count();
        String name(int position);
        void open(int position);
    }

    public static final int PREVIEW_LIMIT = 6;

    private static final int[] COLORS = {
        0xffa52265, 0xff683bb0, 0xff2854a5, 0xff007c83,
        0xffad4615, 0xff3d7728, 0xffb5263b, 0xff795548
    };

    private GenreCards() {}

    private static int dp(Context context, int value) {
        return Math.round(value * context.getResources().getDisplayMetrics().density);
    }

    public static int color(String name) {
        return COLORS[(name == null ? 0 : name.hashCode()) & 7];
    }

    private static TextView card(Context context, final Source source, final int position) {
        TextView text = new TextView(context);
        String name = source.name(position);
        text.setText(name);
        text.setTextColor(Color.WHITE);
        text.setTextSize(17);
        text.setTypeface(Typeface.DEFAULT, Typeface.BOLD);
        text.setGravity(Gravity.CENTER_VERTICAL | Gravity.LEFT);
        text.setPadding(dp(context, 16), dp(context, 12), dp(context, 16), dp(context, 12));
        text.setMinHeight(dp(context, 96));
        GradientDrawable background = new GradientDrawable();
        background.setColor(color(name));
        background.setCornerRadius(dp(context, 12));
        text.setBackgroundDrawable(background);
        text.setOnClickListener(new View.OnClickListener() {
            @Override public void onClick(View view) {
                source.open(position);
            }
        });
        return text;
    }

    public static void bind(View root, final Source source) {
        ViewGroup host = (ViewGroup) root;
        final Context context = root.getContext();
        host.removeAllViews();
        LinearLayout preview = new LinearLayout(context);
        preview.setOrientation(LinearLayout.VERTICAL);
        preview.setPadding(dp(context, 16), 0, dp(context, 16), dp(context, 8));
        int count = Math.min(PREVIEW_LIMIT, source.count());
        for (int i = 0; i < count; i += 2) {
            LinearLayout row = new LinearLayout(context);
            for (int j = i; j < Math.min(i + 2, count); j++) {
                LinearLayout.LayoutParams params = new LinearLayout.LayoutParams(0, -1, 1);
                params.setMargins(j == i ? 0 : dp(context, 6), 0, j == i ? dp(context, 6) : 0, 0);
                row.addView(card(context, source, j), params);
            }
            if (i + 1 == count) row.addView(new View(context), new LinearLayout.LayoutParams(0, 1, 1));
            LinearLayout.LayoutParams params = new LinearLayout.LayoutParams(-1, dp(context, 108));
            params.bottomMargin = dp(context, 12);
            preview.addView(row, params);
        }
        host.addView(preview, new ViewGroup.LayoutParams(-1, -2));
    }
}
