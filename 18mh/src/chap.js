load("common.js");

function execute(url) {
    return readPage(siteUrl(url), function (doc) {
        var articles = doc.select("main.app-content .article");
        if (articles.size()) {
            // Giữ toàn bộ HTML như bản tham khảo, kể cả các khối không có chữ.
            var html = String(articles.html()).trim();
            if (html) return Response.success(html);
        }
        return Response.error("Không tìm thấy nội dung chương trên 18MH.");
    });
}
