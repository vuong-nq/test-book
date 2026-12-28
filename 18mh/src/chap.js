load("common.js");

function execute(url) {
    return readPage(siteUrl(url), function (doc) {
        var article = doc.select("main.app-content .article").first();
        if (article) {
            article.select("script, style, iframe, noscript, ins, .ads, .advertisement").remove();
            if (String(article.text()).trim()) return Response.success(String(article.html()).trim());
        }
        return Response.error("Không tìm thấy nội dung chương trên 18MH.");
    });
}
