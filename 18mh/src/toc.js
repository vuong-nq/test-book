load("common.js");

function execute(url) {
    var book = bookUrl(url);
    return readPage(book && book + "/", function (doc) {
        var items = doc.select(".detail-page__catalog-item");
        var chapters = [], seen = {};
        for (var i = 0; i < items.size(); i++) {
            var item = items.get(i);
            var link = item.select("[href]").first();
            if (!link || /^(#|$)/.test(String(link.attr("href")).trim())) continue;
            var href = siteUrl(String(link.attr("abs:href")) || String(link.attr("href")));
            if (!href || seen[href]) continue;
            var title = String(item.select(".detail-page__chapter-title").text()).trim();
            seen[href] = true;
            chapters.push({ name: title || String(item.text()).trim(), url: href, host: HOST });
        }
        if (!chapters.length) return Response.error("Không tìm thấy chương nào trong mục lục 18MH.");
        return Response.success(chapters);
    });
}
