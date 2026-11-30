export default function initWaline(theme) {
    const config = theme.config.comment.waline;
    // Waline looks up comments by the decoded path, but counts page views by the
    // path as the browser has it, percent-encoded outside ASCII. Give it the
    // decoded path for both, which is also how Valine stored page views and
    // comments in LeanCloud, so sites moving from Valine keep their counts.
    let path = window.location.pathname;
    try {
        path = decodeURI(path);
    } catch {
        // A malformed escape: keep the path as it is.
    }
    Waline.init({ path, ...config });
}
