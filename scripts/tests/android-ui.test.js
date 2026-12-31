const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const read = file => fs.readFileSync(path.resolve(__dirname, '../..', file), 'utf8');

test('legacy Search renders one preview with the complete source, not one list row per genre', () => {
  const search = read('android/app/smali_classes6/zb9.smali');
  const section = search.slice(search.indexOf(':goto_1e'), search.indexOf(':cond_3f\n    iget-object', search.indexOf(':goto_1e')));
  assert.match(section, /LDeeJazzGenreSource;-><init>\(Ljava\/util\/List;Lhl1;\)/);
  assert.match(section, /iput-object v10, v6, Lxh1;->genres/);
  assert.doesNotMatch(section, /goto :goto_1e/);
  assert.match(read('android/app/smali/xh1.smali'), /GenreCards;->bind/);
});

test('remote offer labels are filtered in both target layouts', () => {
  for (const file of ['favorites_topbar', 'settings_item_name_followers_left_photo']) {
    assert.match(read('android/app/res/layout/' + file + '.xml'), /deejazz.ui.OfferLabel/);
  }
  assert.match(read('android/ui/src/io/github/ryahconstantino/deejazz/ui/OfferLabel.java'), /equalsIgnoreCase\("Deezer Free"\)/);
});

test('Account and About no longer build the unwanted rows', () => {
  const account = read('android/app/smali/fq0$a.smali');
  for (const id of ['0x7f120376', '0x7f120375', '0x7f120607']) assert.ok(!account.includes(id));
  assert.ok(!account.includes('Lfq0;->Q0'));
  const about = read('android/app/smali/nm0.smali');
  for (const name of ['title.cgu', 'title.jobs', 'settings.v2.developer']) assert.ok(!about.includes(name));
  assert.ok(about.includes('title.licences'));
  const copyright = read('android/app/res/values/strings.xml').match(/name="dz_copyright_title_copyright_mobile">([^<]+)/)[1];
  assert.ok(!copyright.includes('.com'));
});

test('About uses the white background-free DeeJazz symbol and credits Ryan Constantino', () => {
  assert.match(read('android/app/res/drawable/ic_settings_about.xml'), /deejazz_symbol_white/);
  const symbol = read('android/app/res/drawable/deejazz_symbol_white.xml');
  assert.match(symbol, /android:strokeColor="#ffffffff"/);
  assert.match(symbol, /android:fillColor="#00000000"/);
  assert.doesNotMatch(symbol, /<bitmap|deejazz_launcher_art/);
  assert.match(read('android/app/smali/nm0.smali'), /const-string v2, "Ryan Constantino"/);
  assert.match(read('android/app/smali/nm0.smali'), /PackageInfo;->versionName/);
  assert.doesNotMatch(read('android/app/res/drawable/ic_settings_about.xml'), /android:id="@id\/ic_icon"/);
  assert.match(read('android/app/res/drawable/icon_deezer_logo_fill_small.xml'), /deejazz_launcher_art/);
  for (const file of ['compact.svg', 'compact-icon.svg']) {
    assert.equal(fs.existsSync(path.resolve(__dirname, '../../android/branding', file)), false);
  }
});

test('settings presentation follows the reference hierarchy without replacing DeeJazz branding', () => {
  const layout = read('android/app/res/layout/fragment_settings_list.xml');
  assert.match(layout, /@color\/deejazz_settings_surface/);
  assert.match(layout, /@color\/deejazz_settings_toolbar/);
  assert.match(layout, /@style\/DeeJazz.Settings.Title/);
  assert.doesNotMatch(layout, /@dimen\/toolbar_elevation/);
  const style = read('android/app/res/values/deejazz_ui.xml');
  assert.match(style, /name="deejazz_settings_surface">#ffffff/);
  assert.match(style, /name="android:fontFamily">sans-serif/);
  assert.doesNotMatch(style, /deezer_font|purplelight|tempo_color|theme_accent_primary/);
  assert.match(read('android/app/res/values-night/deejazz_ui.xml'), /name="deejazz_settings_surface">#141216/);
});

test('Settings no longer builds the Developer row', () => {
  assert.doesNotMatch(read('android/app/smali/zo0.smali'), /settings\.v2\.developer/);
});

test('Updates are checked on launch with confirmation, never from a menu row', () => {
  const settings = read('android/app/smali/zo0.smali');
  assert.doesNotMatch(settings, /DeeJazzUpdateCheck/);
  assert.equal(fs.existsSync(path.resolve(__dirname, '../../android/app/smali/DeeJazzUpdateCheck.smali')), false);
  const updater = read('android/updater/src/io/github/ryahconstantino/deejazz/update/GitHubUpdateManager.java');
  assert.match(updater, /AlertDialog/);
  assert.match(updater, /registerActivityLifecycleCallbacks/);
  assert.match(updater, /autoChecked/);
  assert.match(updater, /onActivityResumed/);
  assert.match(updater, /UI_MODE_NIGHT_YES/);
  assert.match(updater, /setTextColor\(Color\.WHITE\)/);
  assert.match(updater, /rightMargin/);
  const splash = read('android/app/res/drawable/branded_launch_white_bg.xml');
  assert.match(splash, /@drawable\/deejazz_launcher_art/);
  assert.doesNotMatch(splash, /ic_deezer_logo_black/);
  const desktop = read('scripts/desktop/auto-update.js');
  assert.match(desktop, /downloadAndInstall/);
  assert.match(desktop, /armUpdateOnQuit/);
  assert.doesNotMatch(desktop, /startAutomaticUpdate|performAutomaticUpdate/);
  const integration = read('scripts/apply-application-integration.js');
  assert.match(integration, /checkForUpdatesAtStartup/);
  assert.match(integration, /will-quit/);
  assert.match(integration, /Atualizar ao sair/);
  assert.match(integration, /deejazz-desktop-v28/);
  assert.doesNotMatch(integration, /function injectUpdateMenuItem/);
  assert.doesNotMatch(integration, /update: "deejazz-update-check"/);
  assert.match(integration, /"com\.deezer\.deezer-desktop"/);
  assert.match(integration, /AppUserModelID/);
});

test('Update row reuses the Data and storage button icon identically', () => {
  assert.match(read('android/app/smali/zo0.smali'), /const v7, 0x7f080462/);
  const button = read('android/app/res/drawable/ic_settings_data_storage.xml');
  assert.match(button, /@color\/palette_blue_900/);
  assert.match(button, /android:id="@id\/ic_icon"/);
  assert.match(button, /android:left="6\.0dp"/);
  assert.equal(fs.existsSync(path.resolve(__dirname, '../../android/app/res/drawable/ic_settings_update.xml')), false);
});

test('Mini-player clears the taller bottom bar and settings shows the user photo', () => {
  assert.match(read('android/app/res/values/dimens.xml'), /name="mini_player_ng_height_bottom_tabbar">130\.0dp/);
  assert.match(
    read('android/app/res/layout/settings_item_name_followers_left_photo.xml'),
    /android:id="@id\/settings_item_icon"[^>]*app:srcCompat="@null"/,
  );
});

test('Reference presentation tokens follow deezer.apkm 9.0.22.2', () => {
  const dimens = read('android/app/res/values/dimens.xml');
  for (const [name, value] of [
    ['player_personalization_button', '48.0dp'],
    ['player_play_pause_button_padding', '8.0dp'],
    ['player_progress_bar_padding', '16.0dp'],
    ['player_cover_elevation', '10.0dp'],
    ['search_input_elevation', '0.0dp'],
    ['cell_with_cover_height', '64.0dp'],
    ['cell_cover_size', '48.0dp'],
    ['mini_player_ng_height_bottom_tabbar', '130.0dp'],
  ]) {
    assert.match(dimens, new RegExp(`name="${name}">${value.replace('.', '\\.')}`));
  }
  assert.match(
    read('android/app/res/drawable/ic_settings_data_storage.xml'),
    /android:left="6\.0dp"/,
  );
});

test('Genre preview has no See more and notification icon is DeeJazz monochrome', () => {
  const genres = read('android/ui/src/io/github/ryahconstantino/deejazz/ui/GenreCards.java');
  assert.doesNotMatch(genres, /See more|Ver mais|showAll/);
  const notif = read('android/app/res/drawable-anydpi-v24/notifications_ic_equaliser.xml');
  assert.match(notif, /android:tint="#ffffff"/);
  assert.doesNotMatch(notif, /23\.8151/);
});

test('Native Android Sign Up is removed and redirects to account.deezer.com/signup', () => {
  const androidDir = path.resolve(__dirname, '../../android');
  const appDir = path.join(androidDir, 'app');
  const externalSignUp = fs.readFileSync(
    path.join(androidDir, 'ui/src/io/github/ryahconstantino/deejazz/ui/ExternalSignUp.java'),
    'utf8',
  );
  assert.ok(externalSignUp.includes('https://account.deezer.com/signup/'));
  assert.ok(externalSignUp.includes('Intent.ACTION_VIEW'));

  for (const removed of [
    'res/layout/unlogged_fragment_email_register.xml',
    'res/layout/unlogged_fragment_msisdn_register.xml',
    'res/layout/fragment_login_container_signup.xml',
    'res/layout/fragment_login_content_signup_email.xml',
    'smali_classes6/fna.smali',
    'smali_classes6/zaa.smali',
    'smali_classes6/yba.smali',
  ]) {
    assert.equal(fs.existsSync(path.join(appDir, removed)), false, removed + ' should be removed');
  }

  for (const file of ['smali_classes6/kna.smali', 'smali_classes6/hna.smali', 'smali_classes6/x9a.smali']) {
    const smali = fs.readFileSync(path.join(appDir, file), 'utf8');
    assert.ok(smali.includes('Lio/github/ryahconstantino/deejazz/ui/ExternalSignUp;->open(Landroid/content/Context;)Z'));
    assert.doesNotMatch(smali, /L(zaa|yba|fna);/);
  }

  const welcome = fs.readFileSync(path.join(appDir, 'res/layout/unlogged_fragment_welcome.xml'), 'utf8');
  assert.ok(welcome.indexOf('@id/welcome_log_in_btn') < welcome.indexOf('@id/welcome_sign_up_btn'));
  assert.ok(welcome.includes('id="@id/partner_login_banner"'));
  assert.ok(welcome.includes('android:visibility="gone"'));

  const styles = fs.readFileSync(path.join(appDir, 'res/values/styles.xml'), 'utf8');
  const start = styles.indexOf('name="WelcomePage.Title"');
  const welcomeTitleBlock = styles.slice(start, start + 320);
  assert.ok(welcomeTitleBlock.includes('sans-serif'));
  assert.equal(welcomeTitleBlock.includes('@font/deezer_font'), false);
});


test("Logged-in home search matches the bottom Search tab and opens it", () => {
  const layout = read("android/app/res/layout/item_page_title_section.xml");
  const searchAt = layout.indexOf("@id/deejazz_home_search");
  const bellAt = layout.indexOf("@id/inbox_button");
  assert.ok(searchAt > 0 && bellAt > searchAt);
  assert.match(layout, /android:id="@id\/deejazz_home_search"[^>]*app:srcCompat="@drawable\/icon_search_medium"/);
  assert.match(layout, /app:layout_constraintEnd_toStartOf="@id\/inbox_button"/);
  assert.match(read("android/app/res/drawable/ic_tab_search.xml"), /@drawable\/icon_search_medium/);
  assert.match(read("android/app/res/values/public.xml"), /name="deejazz_home_search"/);
  assert.match(read("android/app/smali/hf1.smali"), /HomeSearch;->bind\(Landroid\/view\/View;\)V/);
  const helper = read("android/ui/src/io/github/ryahconstantino/deejazz/ui/HomeSearch.java");
  assert.match(helper, /SEARCH_TAB_ID = 4/);
  assert.match(helper, /setSelectedItemId/);
  assert.match(helper, /0x7f0a00d2/);
  assert.match(read("scripts/build-android.js"), /HomeSearch\.java/);
});

test("Page titles use system sans-serif and bottom tabs use the reference label size", () => {
  const styles = read("android/app/res/values/styles.xml");
  const h1 = styles.slice(styles.indexOf('<style name="h1">'), styles.indexOf('<style name="h1">') + 220);
  assert.match(h1, /android:fontFamily">sans-serif/);
  assert.doesNotMatch(h1, /deezer_font/);
  assert.match(styles, /<style name="TabBar"[\s\S]*?android:textSize">12\.0sp/);
});
