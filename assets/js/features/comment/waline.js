export default function initWaline(theme) {
    const { pageview, ...config } = theme.config.comment.waline;
    // Waline looks up the comments and comment count by the path, which it decodes.
    Waline.init(config);
    if (pageview) {
        // Waline counts page views by the path as the browser has it, percent-encoded
        // outside ASCII, unlike its comments. Count them by the decoded path, as Valine
        // stored them, so that they match the comments and the page views from Valine.
        let path = window.location.pathname;
        try {
            path = decodeURI(path);
        } catch {
            // A malformed escape: keep the path as it is.
        }
        Waline.pageviewCount({ serverURL: config.serverURL, path, lang: config.lang });
    }
}
