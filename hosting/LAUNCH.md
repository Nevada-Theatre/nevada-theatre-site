# Hosting the site at HostRocket

**Launched January 1, 2027.** The old WordPress settings file is `public_html/.htaccess-wordpress`.

The theatre's domain and email settings are not involved in any of this. Only files on the web host change.

## How publishing works
`.github/workflows/hostrocket.yml` rebuilds the site on every change and copies it to the `newsite` folder inside `public_html` with `tools/publish_ftp.py`. It uploads only what changed, over an encrypted connection, and removes only files it uploaded itself. The FTP account can open only the `newsite` folder, so a publish cannot reach WordPress.

It needs two repository secrets (Settings → Secrets and variables → Actions): `HOSTROCKET_FTP_USER` and `HOSTROCKET_FTP_PASSWORD`. Until they exist it does nothing. If the FTP password changes, update the second one.

Until launch, the copy at `https://nevadatheatre.com/newsite/` is hidden from search engines. Don't sign in to its admin page there while WordPress shares the address; use the github.io one.

## Launch: swap one file
1. In DirectAdmin's File Manager, open `domains/nevadatheatre.com/public_html`. Rename `.htaccess` to `.htaccess-wordpress`.
2. Create a new file named `.htaccess` containing everything in [`launch.htaccess`](launch.htaccess). The new site is now live at nevadatheatre.com.
3. In `.github/workflows/hostrocket.yml`, change `SITE_URL` to `https://nevadatheatre.com`. That publish lifts the "hidden from search engines" setting.

WordPress's files and database stay where they are, but nothing on the web can reach them, apart from pictures in `wp-content/uploads` that old newsletters link to.

## Going back to WordPress
Delete the new `.htaccess` and rename `.htaccess-wordpress` back to `.htaccess`. WordPress returns at once, as it was. Then set `SITE_URL` back to `https://nevadatheatre.com/newsite`.
